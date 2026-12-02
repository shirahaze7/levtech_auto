const STORAGE_KEY = "levtechAutoData";

function setStatus(message, isError = false) {
  const status = document.getElementById("status");
  status.textContent = message;
  status.style.color = isError ? "#b91c1c" : "#374151";
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

function isNumber(value) {
  return typeof value === "number" && !Number.isNaN(value);
}

function normalizeDateKey(value) {
  const match = String(value || "").match(/\d{1,2}\/\d{1,2}/);
  if (!match) return null;

  const [month, day] = match[0].split("/");
  return `${pad2(month)}/${pad2(day)}`;
}

function toTime(hour, minute) {
  if (!isNumber(hour) || !isNumber(minute)) return null;
  return `${pad2(hour)}:${pad2(minute)}`;
}

function toBreak(hour, minute) {
  if (!isNumber(hour) || !isNumber(minute)) return "0:00";
  return `${pad2(hour)}:${pad2(minute)}`;
}

function parseScheduleFromRows(rows) {
  const result = {};

  rows.forEach((row) => {
    if (!row || row.length < 7) return;

    const day = row[1];
    const startHour = row[3];
    const startMinute = row[4];
    const endHour = row[5];
    const endMinute = row[6];
    const restHour = row[9];
    const restMinute = row[10];

    if (!isNumber(day) || !isNumber(startHour) || !isNumber(endHour)) return;

    const date = new Date((day - 25569) * 86400 * 1000);
    const month = pad2(date.getMonth() + 1);
    const dayOfMonth = pad2(date.getDate());
    const key = `${month}/${dayOfMonth}`;

    result[key] = {
      start: toTime(startHour, startMinute),
      end: toTime(endHour, endMinute),
      break: toBreak(restHour, restMinute),
    };
  });

  return result;
}

function parseWorkbookFile(buffer) {
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

  return parseScheduleFromRows(rows);
}

async function saveSchedule(schedule) {
  await chrome.storage.local.set({ [STORAGE_KEY]: schedule });
}

function isLevtechPageUrl(url) {
  if (!url) return false;
  return /https:\/\/(?:[\w-]+\.)?(?:levtech|levtech-mynavi)\.jp\//i.test(url);
}

function sendApplyMessageWithRetry(tabId, retriesLeft = 8) {
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tabId, { type: "apply" }, () => {
      if (!chrome.runtime.lastError) {
        resolve(true);
        return;
      }

      if (retriesLeft > 0) {
        setTimeout(() => {
          resolve(sendApplyMessageWithRetry(tabId, retriesLeft - 1));
        }, 500);
        return;
      }

      resolve(false);
    });
  });
}

async function loadAndApplyToTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab || !tab.id) {
    setStatus("アクティブなタブが見つかりませんでした。", true);
    return;
  }

  if (!isLevtechPageUrl(tab.url)) {
    setStatus("レバテックの勤務入力ページを開いてから実行してください。", true);
    return;
  }

  const ok = await sendApplyMessageWithRetry(tab.id);

  if (!ok) {
    setStatus("レバテックのページではないか、ページの読み込みが完了していません。少し待ってからもう一度実行してください。", true);
    return;
  }

  setStatus("ページに適用しました。");
}

async function handleFileSelection(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) {
    return;
  }

  setStatus("Excelを読み込んでいます...");

  try {
    const buffer = await file.arrayBuffer();
    const schedule = parseWorkbookFile(buffer);

    if (!Object.keys(schedule).length) {
      setStatus("有効な勤務データが見つかりませんでした。", true);
      return;
    }

    await saveSchedule(schedule);
    setStatus(`${Object.keys(schedule).length}件のデータを保存しました。`);
  } catch (error) {
    console.error(error);
    setStatus("Excelの読み込みに失敗しました。ファイル形式を確認してください。", true);
  }
}

async function clearSavedData() {
  await chrome.storage.local.remove(STORAGE_KEY);
  setStatus("保存データを削除しました。");
}

document.getElementById("excel-file").addEventListener("change", handleFileSelection);
document.getElementById("apply-button").addEventListener("click", loadAndApplyToTab);
document.getElementById("clear-button").addEventListener("click", clearSavedData);

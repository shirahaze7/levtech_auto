const STORAGE_KEY = "levtechAutoData";

function convertToDateKey(value) {
  const match = String(value || "").match(/\d{1,2}\/\d{1,2}/);
  if (!match) return null;

  const [month, day] = match[0].split("/");
  return `${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`;
}

function normalizeScheduleData(data) {
  if (!data || typeof data !== "object") return {};

  return Object.entries(data).reduce((acc, [key, value]) => {
    acc[String(key).trim()] = value;
    return acc;
  }, {});
}

function triggerFieldEvents(el) {
  if (!el) return;

  ["input", "change", "blur", "focusout"].forEach((eventName) => {
    el.dispatchEvent(new Event(eventName, { bubbles: true }));
  });
}

function findInputByNameSuffix(row, suffix) {
  return row.querySelector(`input[name$="${suffix}"]`);
}

function applyScheduleToPage(data) {
  const schedule = normalizeScheduleData(data);
  const rows = Array.from(document.querySelectorAll("table tbody tr"));

  rows.forEach((row) => {
    const cells = Array.from(row.querySelectorAll("td"));
    const text = cells.map((cell) => cell.textContent.trim()).join(" ");
    const dateKey = convertToDateKey(text);

    if (!dateKey || !schedule[dateKey]) return;

    const entry = schedule[dateKey];

    const startInput = findInputByNameSuffix(row, ".startTime");
    const endInput = findInputByNameSuffix(row, ".endTime");
    const relaxInput = findInputByNameSuffix(row, ".breakTime");

    if (startInput && entry.start) {
      startInput.value = entry.start;
      triggerFieldEvents(startInput);
    }

    if (endInput && entry.end) {
      endInput.value = entry.end;
      triggerFieldEvents(endInput);
    }

    if (relaxInput && entry.break) {
      relaxInput.value = entry.break;
      triggerFieldEvents(relaxInput);
    }
  });
}

async function loadAndApply() {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEY);
    const data = result[STORAGE_KEY];

    if (!data || Object.keys(data).length === 0) {
      return;
    }

    applyScheduleToPage(data);
  } catch (error) {
    console.warn("Levtech Auto: storage access failed", error);
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message && message.type === "apply") {
    loadAndApply();
    sendResponse({ ok: true });
  }

  return true;
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", loadAndApply, { once: true });
} else {
  loadAndApply();
}

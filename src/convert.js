(function (root, factory) {
  const api = factory();

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  root.parseExcelSchedule = api.parseExcelSchedule;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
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

  function parseExcelSchedule(rows) {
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
        start: isNumber(startHour) && isNumber(startMinute) ? `${pad2(startHour)}:${pad2(startMinute)}` : null,
        end: isNumber(endHour) && isNumber(endMinute) ? `${pad2(endHour)}:${pad2(endMinute)}` : null,
        break: isNumber(restHour) && isNumber(restMinute) ? `${pad2(restHour)}:${pad2(restMinute)}` : "0:00",
      };
    });

    return result;
  }

  return { parseExcelSchedule, normalizeDateKey };
});

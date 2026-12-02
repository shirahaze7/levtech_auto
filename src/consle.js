(function () {
  function triggerEvents(target) {
    if (!target) return;

    ["input", "change", "blur", "focusout"].forEach((eventName) => {
      target.dispatchEvent(new Event(eventName, { bubbles: true }));
    });
  }

  function applyScheduleToPage(data) {
    const rows = document.querySelectorAll("table tbody tr");

    rows.forEach((row) => {
      const text = Array.from(row.querySelectorAll("td")).map((cell) => cell.textContent.trim()).join(" ");
      const match = text.match(/\d{1,2}\/\d{1,2}/);
      if (!match) return;

      const key = match[0].padStart(5, "0").replace(/^0+/, "");
      const entry = data[key];
      if (!entry) return;

      const startInput = row.querySelector('input[name$="[start_time]"]');
      const endInput = row.querySelector('input[name$="[end_time]"]');
      const relaxInput = row.querySelector('input[name$="[relax_time]"]') || row.querySelector('input[name$="[break_time]"]');

      if (startInput && entry.start) {
        startInput.value = entry.start;
        triggerEvents(startInput);
      }

      if (endInput && entry.end) {
        endInput.value = entry.end;
        triggerEvents(endInput);
      }

      if (relaxInput && entry.break) {
        relaxInput.value = entry.break;
        triggerEvents(relaxInput);
      }
    });
  }

  if (typeof window !== "undefined") {
    window.applyLevtechSchedule = applyScheduleToPage;
  }
})();

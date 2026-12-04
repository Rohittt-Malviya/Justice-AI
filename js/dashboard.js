(function () {
  "use strict";
  document.addEventListener("keydown", (event) => {
    if (event.target.id !== "globalSearch" || event.key !== "Enter") return;
    const query = event.target.value.trim();
    if (!query) return;
    const params = new URLSearchParams({ q: query });
    location.href = `cases.html?${params}`;
  });

  document.addEventListener("DOMContentLoaded", () => {
    const query = new URLSearchParams(location.search).get("q");
    const input = document.getElementById("caseSearch");
    if (query && input) {
      input.value = query;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
}());

(function () {
  "use strict";
  const ui = window.JusticeUI;
  let timers = [];
  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-action="analyze"]');
    if (!button) return;
    const progress = document.getElementById("analysisProgress");
    const result = document.getElementById("analysisResult");
    if (!progress || !result) {
      ui.toast("This case has predefined simulated analysis available in the workspace.");
      return;
    }
    if (ui.currentCase.id !== ui.data.analysis.caseId) {
      ui.toast("No predefined simulated analysis is linked to this case.");
      return;
    }
    if (progress.style.display !== "none") return;
    timers.forEach(window.clearTimeout);
    timers = [];
    const fill = progress.querySelector(".progress-fill");
    const buttons = document.querySelectorAll('[data-action="analyze"]');
    buttons.forEach((item) => { item.disabled = true; });
    progress.style.display = "block";
    fill.style.width = "8%";
    result.style.opacity = ".45";
    ui.toast("Running a short simulated analysis…");
    timers.push(window.setTimeout(() => { fill.style.width = "62%"; }, 200));
    timers.push(window.setTimeout(() => {
      fill.style.width = "100%";
      result.style.opacity = "1";
      ui.toast("Predefined demonstration analysis displayed. No AI service was contacted.");
      timers.push(window.setTimeout(() => {
        progress.style.display = "none";
        fill.style.width = "0";
        buttons.forEach((item) => { item.disabled = false; });
        timers = [];
      }, 800));
    }, 1400));
  });
}());

(function () {
  "use strict";
  const ui = window.JusticeUI;
  document.addEventListener("click", (event) => {
    if (!event.target.closest('[data-action="analyze"]')) return;
    const progress = document.getElementById("analysisProgress");
    const result = document.getElementById("analysisResult");
    if (!progress || !result) {
      ui.toast("This case has predefined simulated analysis available in the workspace.");
      return;
    }
    const fill = progress.querySelector(".progress-fill");
    progress.style.display = "block";
    fill.style.width = "8%";
    result.style.opacity = ".45";
    ui.toast("Running a short simulated analysis…");
    window.setTimeout(() => { fill.style.width = "62%"; }, 200);
    window.setTimeout(() => {
      fill.style.width = "100%";
      result.style.opacity = "1";
      ui.toast("Predefined demonstration analysis displayed. No AI service was contacted.");
      window.setTimeout(() => { progress.style.display = "none"; fill.style.width = "0"; }, 800);
    }, 1400);
  });
}());

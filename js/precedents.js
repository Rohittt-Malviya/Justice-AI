(function () {
  "use strict";
  document.addEventListener("change", (event) => {
    if (event.target.id !== "sortJudgments") return;
    const list = document.getElementById("judgmentList");
    const records = window.JusticeData.judgments.filter((item) => item.caseId === window.JusticeUI.currentCase.id);
    records.sort((a, b) => event.target.value === "date" ? new Date(b.date) - new Date(a.date) : b.score - a.score);
    if (!list) return;
    list.innerHTML = `<div class="content-grid grid-3">${records.map((j) => `<article class="judgment-card"><div class="judgment-score">${j.score}<span class="score-label"> / 100 similarity</span></div><h3>${window.JusticeUI.escapeHtml(j.title)}</h3><div class="judgment-meta">${window.JusticeUI.escapeHtml(j.court)} · ${window.JusticeUI.escapeHtml(j.date)}</div><div class="analysis-section"><h3>Legal provisions</h3><p>${window.JusticeUI.escapeHtml(j.provisions)}</p></div><div class="analysis-section"><h3>Similarities</h3><p>${window.JusticeUI.escapeHtml(j.similarities)}</p></div><div class="analysis-section"><h3>Differences</h3><p>${window.JusticeUI.escapeHtml(j.differences)}</p></div><div class="analysis-section"><h3>Outcome</h3><p>${window.JusticeUI.escapeHtml(j.outcome)}</p></div><span class="badge badge-demo">FICTIONAL DEMONSTRATION RECORD</span></article>`).join("")}</div>`;
  });
}());

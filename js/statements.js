(function () {
  "use strict";
  const ui = window.JusticeUI;

  function renderComparison() {
    const host = document.getElementById("statementComparison");
    const leftId = document.getElementById("statementLeft")?.value;
    const rightId = document.getElementById("statementRight")?.value;
    if (!host) return;
    const left = window.JusticeData.statements.find((item) => item.id === leftId);
    const right = window.JusticeData.statements.find((item) => item.id === rightId);
    if (!left || !right) return;
    if (left.id === right.id) {
      host.innerHTML = `<div class="info-banner"><span>ⓘ</span><span>Select two different fictional sources to compare the sample excerpts.</span></div>`;
      return;
    }
    const leftPhrase = left.id === "witness-a" ? "shortly after 9:00 AM" : left.id === "witness-b" ? "approximately 9:30 AM" : "scheduled for the afternoon";
    const rightPhrase = right.id === "witness-a" ? "shortly after 9:00 AM" : right.id === "witness-b" ? "approximately 9:30 AM" : "scheduled for the afternoon";
    const textWithMark = (text, phrase) => ui.escapeHtml(text).replace(ui.escapeHtml(phrase), `<mark class="mark-diff">${ui.escapeHtml(phrase)}</mark>`);
    host.innerHTML = `<div class="compare-grid">${[left, right].map((item, index) => `<div><div class="section-heading"><div><h2>${ui.escapeHtml(item.source)}</h2><p>${ui.escapeHtml(item.date)} · ${ui.escapeHtml(item.page)}</p></div></div><div class="statement-text">${textWithMark(item.text, index === 0 ? leftPhrase : rightPhrase)}</div></div>`).join("")}</div>`;
  }

  document.addEventListener("change", (event) => {
    if (["statementLeft", "statementRight"].includes(event.target.id)) renderComparison();
  });
}());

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
    host.innerHTML = ui.statementCompareMarkup(left, right);
  }

  document.addEventListener("change", (event) => {
    if (["statementLeft", "statementRight"].includes(event.target.id)) renderComparison();
  });
}());

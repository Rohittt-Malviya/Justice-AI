(function () {
  "use strict";
  const ui = window.JusticeUI;

  function filterCases() {
    const search = (document.getElementById("caseSearch")?.value || "").trim().toLowerCase();
    const status = document.getElementById("statusFilter")?.value || "";
    const category = document.getElementById("categoryFilter")?.value || "";
    let visible = 0;
    document.querySelectorAll("[data-case-row]").forEach((row) => {
      const textMatch = row.textContent.toLowerCase().includes(search);
      const match = textMatch && (!status || row.dataset.status === status) && (!category || row.dataset.category === category);
      row.hidden = !match;
      if (match) visible += 1;
    });
    const empty = document.getElementById("caseEmpty");
    if (empty) empty.hidden = visible !== 0;
    const count = document.getElementById("caseCount");
    if (count) count.textContent = `${visible} matching fictional records`;
  }

  function showCreateCase() {
    ui.showModal("Create a fictional case", `<form id="newCaseForm" class="modal-form">
      <div class="form-group"><label for="newCaseNumber">Case number</label><input id="newCaseNumber" name="number" value="DEMO-2026-${String(window.JusticeData.cases.length + 1).padStart(3, "0")}" required></div>
      <div class="form-group"><label for="newCaseCategory">Category</label><select id="newCaseCategory" name="category"><option>Criminal</option><option>Civil</option><option>Commercial</option><option>Family</option></select></div>
      <div class="form-group full"><label for="newCaseTitle">Case title</label><input id="newCaseTitle" name="title" placeholder="Sample party vs. Sample party" required></div>
      <div class="form-group full"><label for="newCaseCourt">Court</label><input id="newCaseCourt" name="court" value="Sample District Court, Bhopal" required></div>
      <div class="form-group"><label for="newCaseFiling">Filing date</label><input id="newCaseFiling" name="filed" value="04 Dec 2026" required></div>
      <div class="form-group"><label for="newCaseStatus">Status</label><select id="newCaseStatus" name="status"><option>Pending</option><option>In progress</option><option>Review</option></select></div>
      <div class="form-group full"><div class="info-banner"><span>DEMO</span><span>Only add fictional parties and details. This record remains in this page session.</span></div></div>
      <div id="caseFormError" class="form-group full" role="alert" hidden></div>
      <div class="form-group full form-actions"><button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button><button class="btn btn-primary" type="submit">Create sample case</button></div>
    </form>`);
  }

  document.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (action === "new-case") showCreateCase();
  });

  document.addEventListener("input", (event) => {
    if (event.target.id === "caseSearch") filterCases();
  });
  document.addEventListener("change", (event) => {
    if (["statusFilter", "categoryFilter"].includes(event.target.id)) filterCases();
  });

  document.addEventListener("submit", (event) => {
    if (event.target.id !== "newCaseForm") return;
    event.preventDefault();
    const form = new FormData(event.target);
    const record = {
      id: String(form.get("number")).trim(),
      title: String(form.get("title")).trim(),
      court: String(form.get("court")).trim(),
      category: String(form.get("category")),
      filed: String(form.get("filed")).trim(),
      status: String(form.get("status")),
      nextHearing: "To be scheduled",
      judge: "Sample presiding judge",
      demoCreated: true
    };
    if ([record.id, record.title, record.court, record.filed].some((value) => !value)) {
      const error = document.getElementById("caseFormError");
      error.textContent = "Case number, title, court, and filing date are required.";
      error.hidden = false;
      return;
    }
    if (window.JusticeData.cases.some((item) => item.id.toLowerCase() === record.id.toLowerCase())) {
      ui.toast("That fictional case number already exists in this session.");
      return;
    }
    window.JusticeData.cases.unshift(record);
    sessionStorage.setItem("justice-ai-demo-created-cases", JSON.stringify(window.JusticeData.cases.filter((item) => item.demoCreated)));
    ui.closeModal();
    if (ui.page === "cases") {
      const body = document.querySelector("#casesTable tbody");
      if (body) {
        const statusClass = { Pending: "badge-pending", "In progress": "badge-progress", Review: "badge-review" }[record.status];
        body.insertAdjacentHTML("afterbegin", `<tr data-case-row data-status="${ui.escapeHtml(record.status)}" data-category="${ui.escapeHtml(record.category)}"><td><span class="case-name">${ui.escapeHtml(record.title)}</span><span class="case-number">${ui.escapeHtml(record.id)}</span></td><td>${ui.escapeHtml(record.court)}</td><td>${ui.escapeHtml(record.category)}</td><td>${ui.escapeHtml(record.filed)}</td><td><span class="badge ${statusClass}">${ui.escapeHtml(record.status)}</span></td><td>${ui.escapeHtml(record.nextHearing)}</td><td><a class="text-button" href="${ui.caseLink(record)}">Open case →</a></td></tr>`);
        document.getElementById("caseSearch").value = "";
        document.getElementById("statusFilter").value = "";
        document.getElementById("categoryFilter").value = "";
      }
      filterCases();
    } else if (ui.page === "dashboard") {
      ui.refresh();
    }
    ui.toast(`${record.id} added as a fictional case for this page session.`);
  });
}());

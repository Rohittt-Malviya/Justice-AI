(function () {
  "use strict";
  const ui = window.JusticeUI;

  document.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-tab]");
    if (tab) {
      const tabList = tab.closest(".tab-list");
      const content = tab.closest(".panel");
      tabList?.querySelectorAll(".tab-button").forEach((button) => {
        const active = button === tab;
        button.classList.toggle("active", active);
        button.setAttribute("aria-selected", String(active));
      });
      content?.querySelectorAll(".tab-pane").forEach((pane) => pane.classList.toggle("active", pane.id === tab.dataset.tab));
      return;
    }
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;

    if (action === "menu") {
      document.body.classList.toggle("sidebar-open");
    } else if (action === "logout") {
      sessionStorage.removeItem("justice-ai-demo");
      sessionStorage.removeItem("justice-ai-demo-created-cases");
      localStorage.removeItem("justice-ai-demo");
      location.href = "login.html";
    } else if (action === "notifications") {
      ui.toast("No new notifications in this fictional demo workspace.");
    } else if (action === "forgot-password") {
      ui.showModal("Password assistance", `<p class="row-meta">Password recovery is not connected in this local prototype.</p><div class="info-banner section-gap"><span>DEMO</span><span>Use the clearly marked sample credentials on the sign-in page to explore the interface.</span></div><div class="form-actions section-gap"><button class="btn btn-primary" type="button" data-action="close-modal">Got it</button></div>`);
    } else if (action === "close-modal") {
      ui.closeModal();
    } else if (action === "modal-backdrop" && event.target === target) {
      ui.closeModal();
    } else if (action === "preview-report" || action === "case-report") {
      ui.showModal(target.dataset.report || "Case summary report", ui.reportPreview(target.dataset.report || "Case summary report"));
    } else if (action === "print-report") {
      window.print();
    } else if (action === "preview-document") {
      const name = target.dataset.name || "Sample document";
      ui.showModal(name, `<div class="info-banner"><span>LOCAL PREVIEW</span><span>No document is sent to a service. This is a demonstration preview panel.</span></div><div style="min-height:220px;display:grid;place-items:center;margin-top:16px;border:1px solid var(--line);background:#fafbfc;color:var(--muted);text-align:center"><div><div style="font:30px Georgia,serif;color:var(--gold)">J</div><strong>${ui.escapeHtml(name)}</strong><p class="row-meta">Sample file preview unavailable in this visual prototype.</p></div></div><div class="form-actions section-gap"><button class="btn btn-primary" type="button" data-action="close-modal">Close preview</button></div>`);
    } else if (action === "browse-files") {
      const input = document.getElementById("fileInput");
      if (input) input.click();
    }
  });

  document.addEventListener("change", (event) => {
    if (event.target.matches(".case-select")) {
      const url = new URL(location.href);
      url.searchParams.set("case", event.target.value);
      location.href = url.pathname + url.search;
    }
  });

  document.addEventListener("submit", (event) => {
    if (event.target.id !== "loginForm") return;
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const credentials = window.JusticeData.demoCredentials;
    if (email !== credentials.email || password !== credentials.password) {
      const error = document.getElementById("loginError");
      error.textContent = "Those details do not match the sample credentials shown below.";
      error.style.display = "block";
      return;
    }
    const storage = event.target.elements.remember.checked ? localStorage : sessionStorage;
    storage.setItem("justice-ai-demo", "signed-in");
    location.href = "dashboard.html";
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      ui.closeModal();
      document.body.classList.remove("sidebar-open");
    }
  });
}());

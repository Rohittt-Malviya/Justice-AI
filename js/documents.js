(function () {
  "use strict";
  const ui = window.JusticeUI;
  const maxFileSize = 20 * 1024 * 1024;
  const allowedExtensions = new Set(["pdf", "doc", "docx", "jpg", "jpeg", "png", "txt"]);
  let nextUploadId = 0;

  function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function currentDocumentCount() {
    return ui.data.documents.filter((item) => item.caseId === ui.currentCase.id).length;
  }

  function updateCount() {
    const count = document.getElementById("documentCount");
    if (count) count.textContent = `${currentDocumentCount()} items`;
  }

  function makeListRow(item) {
    const row = document.createElement("tr");
    row.dataset.documentId = item.id;
    row.innerHTML = `<td><span class="case-name">${ui.escapeHtml(item.name)}</span></td><td>${ui.escapeHtml(item.category)}</td><td>${ui.escapeHtml(item.size)}</td><td>${ui.escapeHtml(item.date)}</td><td><span class="badge badge-processing">Processing</span></td><td><button class="text-button" type="button" data-action="preview-document" data-name="${ui.escapeHtml(item.name)}">Preview</button> <button class="text-button" type="button" data-action="remove-document" data-document-id="${ui.escapeHtml(item.id)}" aria-label="Remove ${ui.escapeHtml(item.name)}">Remove</button></td>`;
    return row;
  }

  function addFiles(files) {
    const queue = document.getElementById("uploadQueue");
    const list = document.getElementById("documentsList");
    if (!queue || !list || !files.length) return;

    const accepted = [];
    const rejected = [];
    Array.from(files).forEach((file) => {
      const extension = file.name.split(".").pop().toLowerCase();
      if (!allowedExtensions.has(extension)) {
        rejected.push(`${file.name}: unsupported file type`);
      } else if (file.size > maxFileSize) {
        rejected.push(`${file.name}: exceeds the 20 MB limit`);
      } else {
        accepted.push(file);
      }
    });

    const category = document.getElementById("docCategory")?.value || "Other";
    accepted.forEach((file) => {
      list.querySelector("[data-empty-documents]")?.remove();
      const item = {
        id: `upload-${Date.now()}-${nextUploadId++}`,
        caseId: ui.currentCase.id,
        name: file.name,
        size: formatSize(file.size),
        category,
        status: "Processing",
        date: new Intl.DateTimeFormat("en", { day: "2-digit", month: "short", year: "numeric" }).format(new Date()),
        timers: []
      };
      ui.data.documents.unshift(item);
      const row = document.createElement("div");
      row.className = "document-row";
      row.dataset.documentId = item.id;
      row.innerHTML = `<span class="file-icon">FILE</span><span class="row-main"><span class="row-title">${ui.escapeHtml(item.name)}</span><span class="row-meta">${ui.escapeHtml(item.category)} · ${item.size}</span><span class="progress-track"><span class="progress-fill"></span></span></span><span class="badge badge-processing">Processing</span><button class="text-button" type="button" data-action="remove-document" data-document-id="${ui.escapeHtml(item.id)}" aria-label="Remove ${ui.escapeHtml(item.name)}">Remove</button>`;
      queue.appendChild(row);
      list.prepend(makeListRow(item));
      item.timers.push(window.setTimeout(() => {
        row.querySelector(".progress-fill").style.width = "48%";
      }, 120));
      item.timers.push(window.setTimeout(() => {
        row.querySelector(".progress-fill").style.width = "100%";
        const queueStatus = row.querySelector(".badge");
        queueStatus.className = "badge badge-ready";
        queueStatus.textContent = "Ready";
        item.status = "Ready";
        const tableStatus = list.querySelector(`[data-document-id="${item.id}"] .badge`);
        if (tableStatus) {
          tableStatus.className = "badge badge-ready";
          tableStatus.textContent = "Ready";
        }
        updateCount();
      }, 1100));
    });

    updateCount();
    const feedback = [];
    if (accepted.length) feedback.push(`${accepted.length} local file${accepted.length === 1 ? "" : "s"} added to the simulated upload queue.`);
    if (rejected.length) feedback.push(`Skipped ${rejected.length}: ${rejected.join("; ")}.`);
    if (feedback.length) ui.toast(feedback.join(" "));
  }

  document.addEventListener("change", (event) => {
    if (event.target.id === "fileInput") {
      addFiles(event.target.files);
      event.target.value = "";
    }
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest('[data-action="remove-document"]');
    if (!button) return;
    const id = button.dataset.documentId;
    const index = ui.data.documents.findIndex((item) => item.id === id && item.caseId === ui.currentCase.id);
    if (index < 0) return;
    const [item] = ui.data.documents.splice(index, 1);
    (item.timers || []).forEach((timer) => window.clearTimeout(timer));
    document.querySelectorAll("[data-document-id]").forEach((element) => {
      if (element.dataset.documentId === id) element.remove();
    });
    const list = document.getElementById("documentsList");
    if (list && !list.querySelector("[data-document-id]")) {
      list.innerHTML = `<tr data-empty-documents><td colspan="6">No documents are linked to this fictional case yet.</td></tr>`;
    }
    updateCount();
    ui.toast(`${item.name} removed from this demonstration workspace.`);
  });

  document.addEventListener("DOMContentLoaded", () => {
    const zone = document.getElementById("uploadZone");
    if (!zone) return;
    ["dragenter", "dragover"].forEach((name) => zone.addEventListener(name, (event) => {
      event.preventDefault();
      zone.classList.add("dragging");
    }));
    ["dragleave", "drop"].forEach((name) => zone.addEventListener(name, (event) => {
      event.preventDefault();
      zone.classList.remove("dragging");
    }));
    zone.addEventListener("drop", (event) => addFiles(event.dataTransfer.files));
  });
}());

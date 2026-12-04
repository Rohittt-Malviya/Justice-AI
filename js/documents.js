(function () {
  "use strict";
  const ui = window.JusticeUI;

  function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function addFiles(files) {
    const queue = document.getElementById("uploadQueue");
    if (!queue || !files.length) return;
    Array.from(files).forEach((file) => {
      const category = document.getElementById("docCategory")?.value || "Other";
      const item = { name: file.name, size: formatSize(file.size), category, status: "Processing", date: "04 Dec 2026" };
      window.JusticeData.documents.unshift(item);
      const row = document.createElement("div");
      row.className = "document-row";
      row.innerHTML = `<span class="file-icon">FILE</span><span class="row-main"><span class="row-title">${ui.escapeHtml(item.name)}</span><span class="row-meta">${ui.escapeHtml(item.category)} · ${item.size}</span><span class="progress-track"><span class="progress-fill"></span></span></span><span class="badge badge-processing">Processing</span>`;
      queue.appendChild(row);
      const fill = row.querySelector(".progress-fill");
      window.setTimeout(() => { fill.style.width = "48%"; }, 120);
      window.setTimeout(() => {
        fill.style.width = "100%";
        const status = row.querySelector(".badge");
        status.className = "badge badge-ready";
        status.textContent = "Ready";
        item.status = "Ready";
        const list = document.getElementById("documentsList");
        if (list) {
          const tr = document.createElement("tr");
          tr.innerHTML = `<td><span class="case-name">${ui.escapeHtml(item.name)}</span></td><td>${ui.escapeHtml(item.category)}</td><td>${item.size}</td><td>${item.date}</td><td><span class="badge badge-ready">Ready</span></td><td><button class="text-button" type="button" data-action="preview-document" data-name="${ui.escapeHtml(item.name)}">Preview</button></td>`;
          list.prepend(tr);
        }
        const count = document.getElementById("documentCount");
        if (count) count.textContent = `${window.JusticeData.documents.length} items`;
      }, 1100);
    });
    ui.toast(`${files.length} local file${files.length === 1 ? "" : "s"} added to the simulated upload queue.`);
  }

  document.addEventListener("change", (event) => {
    if (event.target.id === "fileInput") {
      addFiles(event.target.files);
      event.target.value = "";
    }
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

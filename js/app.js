(function () {
  "use strict";

  const data = window.JusticeData;
  const page = document.body.dataset.page || "dashboard";
  const caseId = new URLSearchParams(location.search).get("case") || data.cases[0].id;
  const currentCase = data.cases.find((item) => item.id === caseId) || data.cases[0];
  const nav = [
    ["dashboard", "dashboard.html", "⌂", "Dashboard"],
    ["cases", "cases.html", "▤", "Case management"],
    ["documents", "documents.html", "▧", "Documents"],
    ["analysis", "analysis.html", "◈", "AI analysis"],
    ["statements", "statements.html", "≋", "Statements"],
    ["hearings", "hearings.html", "◷", "Hearing timeline"],
    ["precedents", "precedents.html", "§", "Similar judgments"],
    ["assistant", "assistant.html", "✦", "Legal assistant"],
    ["reports", "reports.html", "▥", "Reports"]
  ];
  const pageInfo = {
    dashboard: ["Workspace overview", "A concise view of your fictional case portfolio and recent activity."],
    cases: ["Case management", "Search, filter, and review fictional demonstration case records."],
    workspace: ["Case workspace", "A structured view of the selected fictional case and its related work."],
    documents: ["Document management", "Select local files to demonstrate a document intake workflow. Nothing is uploaded."],
    analysis: ["AI case analysis", "Review predefined simulated analysis for the selected fictional case."],
    statements: ["Statement comparison", "Compare fictional source excerpts. Highlighted differences are illustrative only."],
    hearings: ["Hearing timeline", "Review a chronological demonstration record of past and scheduled hearings."],
    precedents: ["Similar judgments", "Compare fictional judgment examples. These are not real citations or precedents."],
    assistant: ["AI legal assistant", "Ask a sample question and receive a predefined demonstration response."],
    reports: ["Report generation", "Preview and print sample reports using fictional demonstration content."]
  };
  const icon = (mark) => `<span class="nav-icon" aria-hidden="true">${mark}</span>`;
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  })[char]);
  const statusClass = (status) => ({
    "Pending": "badge-pending", "In progress": "badge-progress", "Review": "badge-review",
    "Closed": "badge-closed", "Ready": "badge-ready", "Processing": "badge-processing"
  })[status] || "";
  const badge = (text, modifier) => `<span class="badge ${modifier || statusClass(text)}">${escapeHtml(text)}</span>`;
  const caseOptions = () => data.cases.map((item) => `<option value="${escapeHtml(item.id)}" ${item.id === currentCase.id ? "selected" : ""}>${escapeHtml(item.id)} — ${escapeHtml(item.title)}</option>`).join("");
  const caseLink = (item) => `case-details.html?case=${encodeURIComponent(item.id)}`;

  function caseRows(records) {
    return records.map((item) => `<tr data-case-row data-status="${escapeHtml(item.status)}" data-category="${escapeHtml(item.category)}">
      <td><span class="case-name">${escapeHtml(item.title)}</span><span class="case-number">${escapeHtml(item.id)}</span></td>
      <td>${escapeHtml(item.court)}</td><td>${escapeHtml(item.category)}</td><td>${escapeHtml(item.filed)}</td>
      <td>${badge(item.status)}</td><td>${escapeHtml(item.nextHearing)}</td>
      <td><a class="text-button" href="${caseLink(item)}" aria-label="Open ${escapeHtml(item.id)}">Open case →</a></td>
    </tr>`).join("");
  }

  function shell(content) {
    const info = pageInfo[page] || pageInfo.dashboard;
    const selectedNav = page === "workspace" ? "cases" : page;
    return `<div class="app-shell">
      <aside class="sidebar" id="sidebar">
        <a class="brand" href="dashboard.html" aria-label="Justice AI dashboard">
          <span class="brand-mark">J</span><span class="brand-copy"><span class="brand-name">JUSTICE AI</span><span class="brand-caption">Legal intelligence</span></span>
        </a>
        <div class="nav-label">Workspace</div>
        <nav class="sidebar-nav" aria-label="Main navigation">
          ${nav.map(([key, href, mark, label]) => `<a class="nav-link ${selectedNav === key ? "active" : ""}" href="${href}" ${selectedNav === key ? 'aria-current="page"' : ""}>${icon(mark)}<span>${label}</span></a>`).join("")}
        </nav>
        <div class="sidebar-bottom">
          <div class="sidebar-disclaimer"><strong>DEMONSTRATION ONLY</strong><br>All case records and analysis shown here are fictional. No legal advice or real court data.</div>
          <div class="sidebar-user"><span class="avatar">DA</span><span class="user-copy"><span class="user-name">Demo Account</span><span class="user-role">Prototype workspace</span></span></div>
        </div>
      </aside>
      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left"><button class="top-action mobile-menu" type="button" aria-label="Toggle navigation" data-action="menu">☰</button><span class="crumb">Justice AI <span aria-hidden="true">/</span> <strong>${escapeHtml(info[0])}</strong></span></div>
          <div class="topbar-right">
            <label class="global-search"><span aria-hidden="true">⌕</span><input id="globalSearch" type="search" placeholder="Search cases…" aria-label="Search cases"></label>
            <button class="top-action" type="button" aria-label="Notifications" data-action="notifications">♧</button>
            <button class="top-action" type="button" aria-label="Sign out" data-action="logout">↗</button>
          </div>
        </header>
        <main class="main-content"><div class="page-heading">
          <div><div class="page-kicker">Justice AI / Demonstration prototype</div><h1>${escapeHtml(info[0])}</h1><p>${escapeHtml(info[1])}</p></div>
          ${pageActions()}
        </div>${content}</main>
      </div>
      <div id="modalRoot"></div><div id="toastRoot" aria-live="polite"></div>
    </div>`;
  }

  function pageActions() {
    if (page === "cases") return `<div class="heading-actions"><button class="btn btn-primary" type="button" data-action="new-case">＋ Create new case</button></div>`;
    if (page === "workspace") return `<div class="heading-actions"><a class="btn btn-secondary" href="cases.html">← All cases</a><button class="btn btn-primary" type="button" data-action="case-report">▥ Preview report</button></div>`;
    if (page === "documents") return `<div class="heading-actions"><select class="select-field case-select" aria-label="Choose case">${caseOptions()}</select></div>`;
    if (page === "analysis") return `<div class="heading-actions"><button class="btn btn-primary" type="button" data-action="analyze">◈ Analyze case</button></div>`;
    if (page === "reports") return `<div class="heading-actions"><select class="select-field case-select" aria-label="Choose case">${caseOptions()}</select></div>`;
    if (page === "dashboard") return `<div class="heading-actions"><a class="btn btn-secondary" href="cases.html">View cases</a><button class="btn btn-primary" type="button" data-action="new-case">＋ Create new case</button></div>`;
    return "";
  }

  function statCard(label, value, foot, change) {
    return `<article class="stat-card"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-foot"><span>${foot}</span><span class="stat-change">${change || ""}</span></div></article>`;
  }

  function recentCaseRows(records) {
    return records.map((item) => `<tr><td><span class="case-name">${escapeHtml(item.title)}</span><span class="case-number">${escapeHtml(item.id)}</span></td><td>${escapeHtml(item.category)}</td><td>${badge(item.status)}</td><td>${escapeHtml(item.nextHearing)}</td><td><a class="text-button" href="${caseLink(item)}">Open →</a></td></tr>`).join("");
  }

  function dashboard() {
    const next = data.cases.filter((item) => item.status !== "Closed").slice(0, 3);
    return `<div class="content-grid grid-4">
      ${statCard("Total cases", "128", "Across all categories", "↑ 8 this month")}
      ${statCard("Active cases", "86", "Currently in progress", "67% of total")}
      ${statCard("Pending review", "14", "Require attention", "4 due this week")}
      ${statCard("Upcoming hearings", "09", "Next 30 days", "Next · 18 Dec")}
    </div>
    <div class="content-grid grid-main-aside section-gap">
      <section class="panel panel-pad"><div class="panel-title"><div><h2>Case status distribution</h2><p>Current fictional portfolio · 128 total cases</p></div><span class="badge badge-demo">DEMO DATA</span></div>
        <div class="chart-bars" role="img" aria-label="Fictional case status chart: 14 pending, 62 in progress, 24 in review, 28 closed">
          ${[["Pending", 14, "alt"], ["In progress", 62, ""], ["Review", 24, "alt"], ["Closed", 28, ""]].map(([label, total, tone]) => `<div class="chart-column"><span class="chart-value">${total}</span><span class="chart-bar ${tone}" style="height:${Math.max(14, Number(total) * 1.3)}%"></span><span class="chart-month">${label}</span></div>`).join("")}
        </div><div class="legend"><span class="legend-item"><i class="legend-swatch"></i> Active / closed</span><span class="legend-item"><i class="legend-swatch alt"></i> Pending / review</span></div>
      </section>
      <section class="panel panel-pad"><div class="panel-title"><div><h2>Upcoming hearings</h2><p>Selected fictional dates</p></div><a class="text-button" href="hearings.html">All hearings →</a></div>
        ${next.map((item, index) => `<div class="hearing-row"><span class="date-block"><span class="date-month">${item.nextHearing.split(" ")[1].toUpperCase()}</span><br><span class="date-day">${item.nextHearing.split(" ")[0]}</span></span><span class="row-main"><span class="row-title">${escapeHtml(item.title)}</span><span class="row-meta">${escapeHtml(item.court)}</span></span></div>`).join("")}
      </section>
    </div>
    <div class="content-grid grid-main-aside section-gap">
      <section class="panel"><div class="panel-pad panel-title"><div><h2>Recently analyzed cases</h2><p>Sample records from the demonstration workspace</p></div><a class="text-button" href="cases.html">View all →</a></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Case</th><th>Category</th><th>Status</th><th>Next hearing</th><th></th></tr></thead><tbody>${recentCaseRows(data.cases.slice(0, 4))}</tbody></table></div>
      </section>
      <section class="panel panel-pad"><div class="panel-title"><div><h2>Recent uploads</h2><p>Fictional files in this demo workspace</p></div><a class="text-button" href="documents.html">All documents →</a></div>
        ${data.documents.slice(0, 4).map((doc) => `<div class="document-row"><span class="file-icon">PDF</span><span class="row-main"><span class="row-title">${escapeHtml(doc.name)}</span><span class="row-meta">${escapeHtml(doc.category)} · ${escapeHtml(doc.size)} · ${escapeHtml(doc.date)}</span></span>${badge(doc.status)}</div>`).join("")}
      </section>
    </div>
    <section class="panel panel-pad section-gap"><div class="panel-title"><div><h2>Recent activity</h2><p>Fictional workspace events</p></div></div>
      <div class="content-grid grid-2">${data.activity.map((item) => `<div class="activity-row"><span class="activity-mark ${item.tone}">${escapeHtml(item.mark)}</span><span class="row-main"><span class="row-title">${escapeHtml(item.title)}</span><span class="row-meta">${escapeHtml(item.detail)}</span></span></div>`).join("")}</div>
    </section>
    <section class="section-gap"><div class="section-heading"><div><h2>Quick actions</h2><p>Jump into a common demonstration flow.</p></div></div>
      <div class="quick-actions">
        <button class="quick-action" data-action="new-case" type="button"><span class="quick-icon">＋</span><span><span class="quick-label">Create case</span><span class="quick-caption">Add a fictional record</span></span></button>
        <a class="quick-action" href="documents.html"><span class="quick-icon">▧</span><span><span class="quick-label">Upload documents</span><span class="quick-caption">Local-only file selection</span></span></a>
        <a class="quick-action" href="analysis.html"><span class="quick-icon">◈</span><span><span class="quick-label">Run case analysis</span><span class="quick-caption">Predefined simulated output</span></span></a>
        <a class="quick-action" href="assistant.html"><span class="quick-icon">✦</span><span><span class="quick-label">Ask assistant</span><span class="quick-caption">Try a sample question</span></span></a>
        <a class="quick-action" href="reports.html"><span class="quick-icon">▥</span><span><span class="quick-label">Generate report</span><span class="quick-caption">Preview and print a sample</span></span></a>
        <a class="quick-action" href="statements.html"><span class="quick-icon">≋</span><span><span class="quick-label">Compare statements</span><span class="quick-caption">Review illustrative excerpts</span></span></a>
      </div>
    </section>`;
  }

  function casesPage() {
    return `<section class="panel panel-pad">
      <div class="filters">
        <input id="caseSearch" class="field" type="search" placeholder="Search case number, title, court…" aria-label="Search cases">
        <select id="statusFilter" class="select-field" aria-label="Filter by status"><option value="">All statuses</option><option>Pending</option><option>In progress</option><option>Review</option><option>Closed</option></select>
        <select id="categoryFilter" class="select-field" aria-label="Filter by category"><option value="">All categories</option><option>Criminal</option><option>Civil</option><option>Commercial</option><option>Family</option></select>
        <span class="toolbar-spacer"></span><span id="caseCount" class="badge badge-demo">${data.cases.length} fictional records</span>
      </div>
      <div class="table-wrap"><table class="data-table" id="casesTable"><thead><tr><th>Case number / title</th><th>Court</th><th>Category</th><th>Filing date</th><th>Status</th><th>Next hearing</th><th>Action</th></tr></thead><tbody>${caseRows(data.cases)}</tbody></table></div>
    </section><div class="info-banner section-gap"><span>ⓘ</span><span>All case numbers, parties, courts, dates, and statuses are fictional demonstration records. They are not court records.</span></div>`;
  }

  function workspacePage() {
    const item = currentCase;
    const tabs = ["Overview", "Documents", "AI Analysis", "Statements", "Hearing Timeline", "Similar Judgments"];
    return `<section class="panel panel-pad">
      <div class="content-grid grid-main-aside" style="align-items:start">
        <div><div class="page-kicker">${escapeHtml(item.id)} · Fictional case</div><h2 style="margin:3px 0 7px;color:var(--navy-950);font:500 22px Georgia,serif">${escapeHtml(item.title)}</h2><div class="row-meta">${escapeHtml(item.court)} · ${escapeHtml(item.category)} matter</div></div>
        <div style="text-align:right">${badge(item.status)}<div class="row-meta" style="margin-top:7px">Next hearing · ${escapeHtml(item.nextHearing)}</div></div>
      </div>
      <div class="tab-list section-gap" role="tablist">${tabs.map((tab, index) => `<button class="tab-button ${index === 0 ? "active" : ""}" type="button" role="tab" aria-selected="${index === 0}" data-tab="workspace-${index}">${tab}</button>`).join("")}</div>
      <div class="tab-pane active" id="workspace-0"><div class="content-grid grid-main-aside"><div><div class="section-heading"><h2>Case overview</h2></div><div class="key-value">
        ${[["Case number", item.id], ["Case title", item.title], ["Court", item.court], ["Category", item.category], ["Filing date", item.filed], ["Case status", item.status], ["Presiding judge", item.judge], ["Next hearing", item.nextHearing]].map(([label, value]) => `<div class="kv-item"><div class="kv-label">${label}</div><div class="kv-value">${escapeHtml(value)}</div></div>`).join("")}
      </div></div><div><div class="info-banner"><span>ⓘ</span><span>All parties, court names, and case history are fabricated for stakeholder review.</span></div><div class="panel-title section-gap"><h2>Workspace shortcuts</h2></div><div class="quick-actions" style="grid-template-columns:1fr 1fr"><a class="quick-action" href="documents.html"><span class="quick-icon">▧</span><span class="quick-label">Documents</span></a><a class="quick-action" href="analysis.html"><span class="quick-icon">◈</span><span class="quick-label">Analysis</span></a><a class="quick-action" href="statements.html"><span class="quick-icon">≋</span><span class="quick-label">Statements</span></a><a class="quick-action" href="hearings.html"><span class="quick-icon">◷</span><span class="quick-label">Hearings</span></a></div></div></div></div>
      <div class="tab-pane" id="workspace-1"><div class="section-heading"><div><h2>Documents</h2><p>Fictional files associated with this workspace</p></div><a class="btn btn-secondary btn-sm" href="documents.html">Manage documents</a></div>${documentRows(data.documents.slice(0, 3))}</div>
      <div class="tab-pane" id="workspace-2"><div class="info-banner"><span>DEMO</span><span>This is a simulated output, not legal analysis or advice.</span></div>${analysisContent()}</div>
      <div class="tab-pane" id="workspace-3"><div class="section-heading"><h2>Statement comparison</h2><a class="text-button" href="statements.html">Open comparison →</a></div>${statementCompareExcerpt()}</div>
      <div class="tab-pane" id="workspace-4"><div class="section-heading"><h2>Hearing history</h2><a class="text-button" href="hearings.html">Open timeline →</a></div>${timelineMarkup()}</div>
      <div class="tab-pane" id="workspace-5"><div class="section-heading"><h2>Similar judgments</h2><a class="text-button" href="precedents.html">Open comparison →</a></div>${judgmentsMarkup()}</div>
    </section>`;
  }

  function documentRows(documents) {
    return documents.map((doc) => `<div class="document-row"><span class="file-icon">PDF</span><span class="row-main"><span class="row-title">${escapeHtml(doc.name)}</span><span class="row-meta">${escapeHtml(doc.category)} · ${escapeHtml(doc.size)} · ${escapeHtml(doc.date)}</span></span>${badge(doc.status)}<button class="btn btn-quiet btn-sm" type="button" data-action="preview-document" data-name="${escapeHtml(doc.name)}">Preview</button></div>`).join("");
  }

  function documentsPage() {
    return `<div class="content-grid grid-main-aside">
      <section class="panel panel-pad"><div class="panel-title"><div><h2>Add documents</h2><p>Files remain in this browser session; no server or external service is used.</p></div><span class="badge badge-demo">LOCAL DEMO</span></div>
        <div id="uploadZone" class="upload-zone"><div><div class="upload-icon">⇧</div><div class="upload-title">Drop files here to add to the demonstration</div><div class="upload-copy">or browse files from this device · PDF, DOCX, JPG, PNG</div><button class="btn btn-secondary btn-sm" type="button" data-action="browse-files">Browse files</button><input id="fileInput" type="file" multiple hidden accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"></div></div>
        <div class="filters section-gap"><label class="kv-label" for="docCategory">Category</label><select id="docCategory" class="select-field"><option>Pleadings</option><option>Statements</option><option>Evidence</option><option>Court orders</option><option>Correspondence</option><option>Other</option></select></div>
        <div id="uploadQueue" aria-live="polite"></div>
      </section>
      <aside class="panel panel-pad"><div class="panel-title"><div><h2>Intake checklist</h2><p>Demonstration guidance</p></div></div>
        <div class="analysis-section"><h3>1. Select files</h3><p>Choose one or more local files. The browser does not transmit them.</p></div>
        <div class="analysis-section"><h3>2. Choose a category</h3><p>Group each demonstration file by its document type.</p></div>
        <div class="analysis-section"><h3>3. Preview sample</h3><p>Use Preview on a listed item to view a local demonstration preview.</p></div>
        <div class="info-banner section-gap"><span>ⓘ</span><span>Files selected here are not saved after leaving or refreshing this page.</span></div>
      </aside>
    </div>
    <section class="panel panel-pad section-gap"><div class="panel-title"><div><h2>Documents in this workspace</h2><p>Fictional sample records and files added during this session</p></div><span id="documentCount" class="badge badge-demo">${data.documents.length} items</span></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>File name</th><th>Category</th><th>File size</th><th>Date added</th><th>Status</th><th></th></tr></thead><tbody id="documentsList">${data.documents.map((doc, index) => `<tr><td><span class="case-name">${escapeHtml(doc.name)}</span></td><td>${escapeHtml(doc.category)}</td><td>${escapeHtml(doc.size)}</td><td>${escapeHtml(doc.date)}</td><td>${badge(doc.status)}</td><td><button class="text-button" type="button" data-action="preview-document" data-index="${index}" data-name="${escapeHtml(doc.name)}">Preview</button></td></tr>`).join("")}</tbody></table></div>
    </section>`;
  }

  function analysisContent() {
    const a = data.analysis;
    return `<div class="analysis-section"><h3>Case summary</h3><p>${escapeHtml(a.summary)}</p></div>
      <div class="content-grid grid-2"><div class="analysis-section"><h3>Important facts</h3><ul>${a.facts.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div><div class="analysis-section"><h3>Parties involved</h3><ul>${a.parties.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div></div>
      <div class="content-grid grid-2"><div class="analysis-section"><h3>Allegations</h3><ul>${a.allegations.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div><div class="analysis-section"><h3>Legal provisions</h3><ul>${a.provisions.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div></div>
      <div class="content-grid grid-2"><div class="analysis-section"><h3>Key legal questions</h3><ul>${a.questions.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div><div class="analysis-section"><h3>Important observations</h3><ul>${a.observations.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div></div>
      <div class="analysis-section"><h3>Evidence references</h3><ul><li>Witness A — Sample statement, page 4 (fictional)</li><li>Exhibit register — sample entry 02 (fictional)</li><li>Interim order — sample page 1 (fictional)</li></ul></div>
      <div class="analysis-section"><h3>Potential inconsistencies · illustrative only</h3><ul>${a.inconsistencies.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>`;
  }

  function analysisPage() {
    return `<div class="content-grid grid-main-aside">
      <section class="panel panel-pad"><div class="panel-title"><div><h2>Simulated case analysis</h2><p>${escapeHtml(currentCase.id)} · ${escapeHtml(currentCase.title)}</p></div><span class="badge badge-demo">DEMO / SIMULATED AI ANALYSIS</span></div>
        <div id="analysisProgress" class="progress-track" style="display:none;margin-bottom:12px"><div class="progress-fill"></div></div><div id="analysisResult">${analysisContent()}</div>
      </section>
      <aside><div class="panel panel-pad"><div class="panel-title"><div><h2>Analysis controls</h2><p>Predefined demonstration workflow</p></div></div>
        <div class="form-group"><label for="analysisCase">Selected case</label><select class="select-field case-select" id="analysisCase">${caseOptions()}</select></div>
        <button class="btn btn-primary" style="width:100%;margin-top:15px" data-action="analyze" type="button">◈ Analyze case</button>
        <div class="info-banner section-gap"><span>!</span><span>Analysis is fixed sample content. It does not process documents, identify real legal issues, or give legal advice.</span></div>
        <a class="btn btn-secondary" style="width:100%;margin-top:12px" href="reports.html">Create sample report</a>
      </div></aside>
    </div>`;
  }

  function statementCompareExcerpt() {
    return `<div class="compare-grid">${data.statements.slice(0, 2).map((s, i) => `<div><div class="section-heading"><div><h2>${escapeHtml(s.source)}</h2><p>${escapeHtml(s.date)} · ${escapeHtml(s.page)}</p></div></div><div class="statement-text">${i === 0 ? "I arrived at the office <mark class='mark-diff'>shortly after 9:00 AM</mark>. The main entrance was <mark class='mark-match'>open</mark> when I reached the building." : "I arrived at the office <mark class='mark-diff'>at approximately 9:30 AM</mark>. The main entrance appeared <mark class='mark-diff'>closed</mark> when I reached the building."} ${escapeHtml(s.text.split(". ").slice(-1)[0])}</div></div>`).join("")}</div>
      <div class="info-banner section-gap"><span>DEMO</span><span>Highlighted differences are automated-looking examples only; they are not real findings or legal conclusions.</span></div>`;
  }

  function statementsPage() {
    return `<div class="content-grid grid-main-aside">
      <section class="panel panel-pad"><div class="panel-title"><div><h2>Compare sample statements</h2><p>Choose two fictional excerpts to compare side by side.</p></div><span class="badge badge-demo">ILLUSTRATIVE ONLY</span></div>
        <div class="compare-grid"><div class="form-group"><label for="statementLeft">Statement one</label><select id="statementLeft" class="select-field">${data.statements.map((s) => `<option value="${s.id}">${escapeHtml(s.source)}</option>`).join("")}</select></div><div class="form-group"><label for="statementRight">Statement two</label><select id="statementRight" class="select-field">${data.statements.map((s, i) => `<option value="${s.id}" ${i === 1 ? "selected" : ""}>${escapeHtml(s.source)}</option>`).join("")}</select></div></div>
        <div id="statementComparison" class="section-gap">${statementCompareExcerpt()}</div>
        <div class="info-banner section-gap"><span>ⓘ</span><span>Differences shown are fictional and do not represent verified inconsistencies, credibility assessments, or legal findings.</span></div>
      </section>
      <aside class="panel panel-pad"><div class="panel-title"><div><h2>Statement library</h2><p>Fictional sources for this case</p></div><span class="badge">${data.statements.length} sources</span></div>
        ${data.statements.map((s) => `<div class="document-row"><span class="file-icon">TXT</span><span class="row-main"><span class="row-title">${escapeHtml(s.source)}</span><span class="row-meta">${escapeHtml(s.date)} · ${escapeHtml(s.page)}</span></span></div>`).join("")}
      </aside>
    </div>`;
  }

  function timelineMarkup() {
    return `<div class="timeline">${data.hearings.map((item) => `<article class="timeline-item ${item.type === "future" ? "future" : ""}"><span class="timeline-dot"></span><time class="timeline-date">${escapeHtml(item.date)}</time><div class="timeline-content"><div class="timeline-title">${escapeHtml(item.title)} ${item.type === "future" ? badge("Scheduled", "badge-pending") : ""}</div><div class="timeline-detail">${escapeHtml(item.detail)}</div><div class="timeline-meta">${escapeHtml(item.court)} · ${escapeHtml(item.judge)}</div></div></article>`).join("")}</div>`;
  }

  function hearingsPage() {
    return `<div class="content-grid grid-main-aside">
      <section class="panel panel-pad"><div class="panel-title"><div><h2>Proceedings chronology</h2><p>Sample entries are fictional, including all dates and orders.</p></div><div class="heading-actions"><button class="btn btn-secondary btn-sm" data-action="timeline-past" type="button">Past</button><button class="btn btn-secondary btn-sm" data-action="timeline-next" type="button">Next hearing</button></div></div>
        <div id="hearingTimeline">${timelineMarkup()}</div>
      </section>
      <aside><div class="panel panel-pad"><div class="panel-title"><div><h2>Next scheduled hearing</h2><p>Fictional calendar information</p></div></div>
        <div class="date-block" style="width:64px;padding:10px"><span class="date-month">DEC 2026</span><br><span class="date-day">18</span></div>
        <div class="analysis-section"><h3>Sample District Court, Bhopal</h3><p>Hon. Justice A. Example · Demonstration courtroom</p></div>
        <div class="analysis-section"><h3>Proceedings</h3><p>Sample matter listed for further directions.</p></div>
        <div class="analysis-section"><h3>Arguments and orders</h3><p>Illustrative placeholder only. No actual argument or court order is represented.</p></div>
        <div class="info-banner section-gap"><span>DEMO</span><span>Do not use these dates or details as legal or court information.</span></div>
      </div></aside>
    </div>`;
  }

  function judgmentsMarkup() {
    return `<div class="content-grid grid-3">${data.judgments.map((j) => `<article class="judgment-card"><div class="judgment-score">${j.score}<span class="score-label"> / 100 similarity</span></div><h3>${escapeHtml(j.title)}</h3><div class="judgment-meta">${escapeHtml(j.court)} · ${escapeHtml(j.date)}</div><div class="analysis-section"><h3>Legal provisions</h3><p>${escapeHtml(j.provisions)}</p></div><div class="analysis-section"><h3>Similarities</h3><p>${escapeHtml(j.similarities)}</p></div><div class="analysis-section"><h3>Differences</h3><p>${escapeHtml(j.differences)}</p></div><div class="analysis-section"><h3>Outcome</h3><p>${escapeHtml(j.outcome)}</p></div><span class="badge badge-demo">FICTIONAL DEMONSTRATION RECORD</span></article>`).join("")}</div>`;
  }

  function precedentsPage() {
    return `<div class="panel panel-pad"><div class="panel-title"><div><h2>Judgment comparison</h2><p>Fictional example records matched to ${escapeHtml(currentCase.id)} for interface demonstration.</p></div><div class="filters" style="margin:0"><select id="sortJudgments" class="select-field" aria-label="Sort sample records"><option value="score">Sort by comparison score</option><option value="date">Sort by sample date</option></select></div></div>
      <div class="info-banner section-gap"><span>!</span><span>Every title, court, date, provision, similarity score, and outcome on this page is invented. These are not actual Indian judgments or citations.</span></div>
      <div id="judgmentList" class="section-gap">${judgmentsMarkup()}</div>
    </div>`;
  }

  function assistantPage() {
    const prompts = ["Summarize this case", "Identify important facts", "Find potential contradictions", "Explain the hearing history", "Show relevant legal provisions", "Compare similar judgments"];
    return `<div class="chat-wrap">
      <section class="panel chat-panel"><div class="panel-pad" style="border-bottom:1px solid var(--line)"><div class="panel-title" style="margin:0"><div><h2>Case conversation</h2><p>${escapeHtml(currentCase.id)} · ${escapeHtml(currentCase.title)}</p></div><span class="badge badge-demo">DEMO RESPONSE</span></div></div>
        <div class="chat-messages" id="chatMessages"><div class="chat-message"><div class="chat-label">DEMO RESPONSE</div>Hello. I can show predefined sample responses about this fictional case. No AI service is connected, and responses are not legal advice.</div></div>
        <form class="chat-compose" id="chatForm"><input class="field" id="chatInput" type="text" placeholder="Ask a question about this sample case…" aria-label="Your question" required><button class="btn btn-primary" type="submit">Send →</button></form>
      </section>
      <aside class="panel panel-pad chat-sidebar"><div class="panel-title"><div><h2>Suggested questions</h2><p>Tap to try a sample prompt</p></div></div><div class="suggestion-list">${prompts.map((prompt) => `<button type="button" class="suggestion" data-prompt="${escapeHtml(prompt)}">${escapeHtml(prompt)} →</button>`).join("")}</div><div class="info-banner section-gap"><span>ⓘ</span><span>Replies are predefined examples and do not use case documents or real AI.</span></div></aside>
    </div>`;
  }

  function reportsPage() {
    return `<section class="panel panel-pad"><div class="panel-title"><div><h2>Available report previews</h2><p>Choose a report to open its demonstration preview, then print from your browser.</p></div><span class="badge badge-demo">${escapeHtml(currentCase.id)}</span></div>
      <div class="content-grid grid-3">${data.reports.map((report) => `<article class="report-card"><span class="report-number">${report.icon}</span><h3>${escapeHtml(report.title)}</h3><p>${escapeHtml(report.detail)}</p><button class="btn btn-secondary btn-sm" type="button" data-action="preview-report" data-report="${escapeHtml(report.title)}">Preview report</button></article>`).join("")}</div>
    </section><div class="info-banner section-gap"><span>ⓘ</span><span>All report contents are sample-only. Printing is local to your browser; no file is uploaded or saved by a server.</span></div>`;
  }

  function loginPage() {
    return `<main class="login-page">
      <section class="login-brand-panel">
        <a class="login-brand-top" href="login.html"><span class="brand-mark">J</span><span><span class="brand-name">JUSTICE AI</span><span class="brand-caption" style="display:block">Legal intelligence</span></span></a>
        <div class="login-hero"><h1>From complex case files to <span>clear legal intelligence.</span></h1><p>A proposed workspace for case organization, document review, hearing history, and structured legal insights — demonstrated here with fictional data only.</p></div>
        <div class="login-footer">A visual prototype for stakeholder review · Not for legal use</div>
      </section>
      <section class="login-form-area"><form id="loginForm" class="login-form">
        <div class="page-kicker">DEMONSTRATION PROTOTYPE</div><h2>Welcome back</h2><p class="login-subtitle">Sign in to explore the Justice AI sample workspace.</p>
        <div class="form-group"><label for="email">Email address</label><input id="email" name="email" type="email" autocomplete="username" placeholder="name@example.com" required></div>
        <div class="form-group"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div>
        <div class="login-options"><label class="remember-check"><input type="checkbox" name="remember"> Remember me</label><button class="text-button" type="button" data-action="forgot-password">Forgot password?</button></div>
        <button class="btn btn-primary login-submit" type="submit">Sign in to demo →</button>
        <div id="loginError" class="login-subtitle" role="alert" style="display:none;color:var(--red)"></div>
        <div class="demo-credentials"><div class="login-demo-label">DEMO CREDENTIALS</div><strong>Email:</strong> demo@justice.ai<br><strong>Password:</strong> JusticeDemo2026!<br><span>Local simulation only. Do not enter real credentials.</span></div>
        <div class="row-meta" style="margin-top:18px;text-align:center">By continuing, you acknowledge this is fictional demonstration software.</div>
      </form></section>
    </main>`;
  }

  function render() {
    const app = document.getElementById("app");
    if (page === "login") {
      app.innerHTML = loginPage();
      return;
    }
    const views = {
      dashboard, cases: casesPage, workspace: workspacePage, documents: documentsPage,
      analysis: analysisPage, statements: statementsPage, hearings: hearingsPage,
      precedents: precedentsPage, assistant: assistantPage, reports: reportsPage
    };
    app.innerHTML = shell((views[page] || dashboard)());
  }

  function toast(message) {
    const root = document.getElementById("toastRoot");
    if (!root) return;
    root.innerHTML = `<div class="toast" role="status">${escapeHtml(message)}</div>`;
    window.setTimeout(() => { root.innerHTML = ""; }, 3200);
  }

  function showModal(title, body) {
    const root = document.getElementById("modalRoot");
    if (!root) return;
    root.innerHTML = `<div class="modal-backdrop" data-action="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><header class="modal-header"><h2 id="modalTitle">${escapeHtml(title)}</h2><button class="modal-close" type="button" aria-label="Close dialog" data-action="close-modal">×</button></header><div class="modal-body">${body}</div></section></div>`;
    root.querySelector(".modal-close").focus();
  }

  function closeModal() {
    const root = document.getElementById("modalRoot");
    if (root) root.innerHTML = "";
  }

  function reportPreview(title) {
    return `<div class="report-preview">
      <div class="info-banner"><span>DEMO</span><span>Fictional sample report · Not legal advice</span></div>
      <h2 style="margin:20px 0 3px;color:var(--navy-950);font:500 22px Georgia,serif">${escapeHtml(title)}</h2>
      <p class="row-meta">JUSTICE AI · Demonstration case ${escapeHtml(currentCase.id)} · Generated locally</p>
      <hr style="border:0;border-top:1px solid var(--line);margin:18px 0">
      <h3 style="color:var(--navy-900);font:500 16px Georgia,serif">Case overview</h3><p>${escapeHtml(currentCase.title)} · ${escapeHtml(currentCase.court)} · ${escapeHtml(currentCase.category)} · Status: ${escapeHtml(currentCase.status)}.</p>
      <h3 style="color:var(--navy-900);font:500 16px Georgia,serif">Summary</h3><p>${escapeHtml(data.analysis.summary)}</p>
      <h3 style="color:var(--navy-900);font:500 16px Georgia,serif">Demonstration note</h3><p>This fictional document is generated for interface review only. All people, case details, references, events, and findings are invented.</p>
      <div class="form-actions"><button class="btn btn-secondary" type="button" data-action="close-modal">Close</button><button class="btn btn-primary" type="button" data-action="print-report">Print preview</button></div>
    </div>`;
  }

  window.JusticeUI = { data, page, currentCase, escapeHtml, toast, showModal, closeModal, reportPreview, caseLink };
  render();
}());

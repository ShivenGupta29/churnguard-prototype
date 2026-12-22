/* =========================================================
   ChurnGuard Interactive Prototype Logic
   ========================================================= */

(function () {
  const STORAGE_KEY = "churnguard_prototype_state_v1";

  const VIEW_META = {
    overview: { title: "Overview", subtitle: "Daily retention briefing · 19 Dec 2026" },
    queue: { title: "Ranked Call List", subtitle: "Prioritised daily outreach queue with explainable reason codes" },
    profile: { title: "Customer Risk Profile", subtitle: "Individual warning signals, usage trend & outcome logging" },
    recovery: { title: "Recovery & Edge Cases", subtitle: "Unexpected situations, stale-data fallback & DPDP safety controls" },
    insights: { title: "Manager Insights", subtitle: "Cross-role performance, saved revenue & monthly learning loop" }
  };

  let state = loadState();
  let currentRole = "manager"; // "manager" | "agent"
  let currentView = "overview";
  let selectedCustomerId = state.customers[0].id;
  let queueFilters = { search: "", band: "all", reason: "all", sort: "score-desc" };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.customers) && parsed.customers.length > 0) {
          return parsed;
        }
      }
    } catch (_) {
      // Ignore storage errors
    }
    return clone(window.CHURNGUARD_SEED);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function resetState() {
    state = clone(window.CHURNGUARD_SEED);
    selectedCustomerId = state.customers[0].id;
    queueFilters = { search: "", band: "all", reason: "all", sort: "score-desc" };
    saveState();
    syncUI();
    showToast("Demo data reset to initial storyboard snapshot.");
  }

  // Helpers
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initials(name) {
    return name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }

  function formatINR(num) {
    return "₹" + Number(num).toLocaleString("en-IN");
  }

  function getBand(score) {
    if (score >= 70) return "high";
    if (score >= 40) return "medium";
    return "low";
  }

  function getRuleBasedFlag(c) {
    const hits = [];
    if (c.daysSinceLogin >= 14) hits.push("14+d no login");
    if (c.complaints30d >= 2) hits.push("2+ complaints");
    if (c.failedPayments >= 1) hits.push("Failed payment");
    if (hits.length >= 2) return { level: "high", label: "Rule: RED", hits };
    if (hits.length === 1) return { level: "medium", label: "Rule: AMBER", hits };
    return { level: "low", label: "Rule: GREEN", hits: ["No rule hit"] };
  }

  function getScoreColor(score) {
    if (score >= 70) return "#B56455";
    if (score >= 40) return "#9E784E";
    return "#527553";
  }

  function getStatusPillClass(status) {
    switch (status) {
      case "Retained":
      case "Healthy":
        return "pill-risk-low";
      case "Do Not Contact":
      case "Churned":
      case "Unreachable":
        return "pill-risk-high";
      case "Follow-Up Scheduled":
      case "False Alarm":
        return "pill-risk-medium";
      default:
        return "pill-cream";
    }
  }

  function getCustomerById(id) {
    return state.customers.find((c) => c.id === id) || state.customers[0];
  }

  function getHighRiskCustomers() {
    return state.customers.filter((c) => c.score >= 70 && c.status !== "Retained" && c.status !== "Churned");
  }

  function getActorLabel() {
    return currentRole === "manager" ? "Riya (Manager)" : "Karan (Agent)";
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("is-hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("is-hidden"), 3400);
  }

  // Role & Navigation
  function enterRole(role) {
    currentRole = role;
    document.getElementById("role-screen").classList.add("is-hidden");
    document.getElementById("app-shell").classList.remove("is-hidden");
    currentView = role === "agent" ? "queue" : "overview";
    syncUI();
    showToast(
      role === "manager"
        ? "Entered as Riya Mehta — Retention Manager"
        : "Entered as Karan Patel — Retention Agent"
    );
  }

  function toggleRole() {
    currentRole = currentRole === "manager" ? "agent" : "manager";
    syncUI();
    showToast(`Switched view to ${getActorLabel()}`);
  }

  function switchView(view) {
    if (!VIEW_META[view]) return;
    currentView = view;
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("is-active"));
    document.getElementById(`view-${view}`).classList.add("is-active");

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === view);
    });

    document.getElementById("page-title").textContent = VIEW_META[view].title;
    document.getElementById("page-subtitle").textContent = VIEW_META[view].subtitle;

    // Close mobile sidebar
    document.getElementById("sidebar").classList.remove("is-open");
    document.getElementById("sidebar-backdrop").classList.remove("is-open");

    if (view === "overview") renderOverview();
    if (view === "queue") renderQueue();
    if (view === "profile") renderProfile();
    if (view === "recovery") renderRecovery();
    if (view === "insights") renderInsights();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openCustomerProfile(customerId) {
    selectedCustomerId = customerId;
    switchView("profile");
  }

  function toggleStaleData(forceValue) {
    state.staleData = typeof forceValue === "boolean" ? forceValue : !state.staleData;
    state.lastUpdatedText = state.staleData ? "27 hours ago (STALE)" : "Updated 14 mins ago";
    state.activityLog.unshift({
      time: "Just now",
      actor: getActorLabel(),
      customer: "System Feed",
      action: state.staleData ? "Rule Backup ON" : "Live Feed ON",
      detail: state.staleData
        ? "Data feed marked >24h stale; switched scoring to Rule-Based Backup flags."
        : "Nightly billing & usage feed restored; ML risk scores active again."
    });
    saveState();
    syncUI();
    showToast(
      state.staleData
        ? "Stale data simulated: switched to Rule-Based Backup mode."
        : "Live ML data feed restored!"
    );
  }

  // Master Sync
  function syncUI() {
    const highCount = getHighRiskCustomers().length;
    const retainedCount = state.customers.filter((c) => c.status === "Retained").length;
    const followUpCount = state.customers.filter(
      (c) => c.status === "Unreachable" || c.status === "Follow-Up Scheduled"
    ).length;

    // Role labels
    const isMgr = currentRole === "manager";
    document.getElementById("sidebar-avatar").textContent = isMgr ? "R" : "K";
    document.getElementById("sidebar-user-name").textContent = isMgr ? "Riya Mehta" : "Karan Patel";
    document.getElementById("sidebar-user-role").textContent = isMgr ? "Retention Manager" : "Retention Agent";
    document.getElementById("role-quick-target").textContent = isMgr ? "Agent" : "Manager";

    // Counts
    document.getElementById("entry-high-count").textContent = highCount;
    document.getElementById("nav-high-count").textContent = highCount;
    document.getElementById("nav-recovery-count").textContent =
      state.customers.filter((c) => c.status === "Unreachable" || c.status === "False Alarm").length;

    // Stale banner & sidebar freshness
    document.getElementById("stale-banner").classList.toggle("is-hidden", !state.staleData);
    const freshnessWidget = document.getElementById("sidebar-freshness");
    freshnessWidget.classList.toggle("is-stale", state.staleData);
    document.getElementById("freshness-title").textContent = state.staleData
      ? "Feed Stale · Backup ON"
      : "Data Feed Live";
    document.getElementById("freshness-time").textContent = state.lastUpdatedText;

    const staleBtn = document.getElementById("toggle-stale-btn");
    staleBtn.classList.toggle("is-stale-btn", state.staleData);
    document.getElementById("toggle-stale-label").textContent = state.staleData
      ? "Restore Live Feed"
      : "Simulate Stale Data";

    // Update email modal counts
    const top = [...state.customers].sort((a, b) => b.score - a.score)[0];
    document.getElementById("email-subject-count").textContent = highCount;
    document.getElementById("email-body-count").textContent = `${highCount} accounts`;
    document.getElementById("email-top-line").textContent =
      `${top.name} — Score ${top.score}/100 (${top.reasons.map((r) => r.label).join(", ")})`;

    // Quick KPI references kept fresh
    document.getElementById("kpi-saved").textContent = retainedCount;
    document.getElementById("kpi-saved-delta").textContent = `${retainedCount} saved`;
    document.getElementById("kpi-followups").textContent = followUpCount;

    switchView(currentView);
  }

  // Render: OVERVIEW
  function renderOverview() {
    const highList = getHighRiskCustomers().sort((a, b) => b.score - a.score);
    const highCount = highList.length;
    const medCount = state.customers.filter((c) => c.score >= 40 && c.score < 70).length;
    const lowCount = state.customers.filter((c) => c.score < 40).length;

    const firstName = currentRole === "manager" ? "Riya" : "Karan";
    document.getElementById("alert-hero-heading").innerHTML =
      `Good morning, ${firstName} — <span>${highCount}</span> high-risk accounts need attention today.`;
    document.getElementById("kpi-high-risk").textContent = highCount;

    document.getElementById("kpi-mode").textContent = state.staleData ? "Rule Backup" : "ML Risk Score";
    const modeBadge = document.getElementById("kpi-mode-badge");
    modeBadge.textContent = state.staleData ? "Fallback" : "Live";
    modeBadge.className = "kpi-chip " + (state.staleData ? "kpi-chip-blush" : "kpi-chip-sage");
    document.getElementById("kpi-mode-foot").textContent = `${state.lastUpdatedText} · ${state.customers.length} accounts`;

    document.getElementById("preview-score-col").textContent = state.staleData ? "Backup Rule" : "Risk Score";

    // Hero top customer card
    const top = highList[0] || state.customers[0];
    const rb = getRuleBasedFlag(top);
    document.getElementById("hero-top-customer").innerHTML = `
      <div class="mini-cust-head">
        <div>
          <div class="mini-cust-name">${escapeHtml(top.name)}</div>
          <span class="muted-xs">${escapeHtml(top.id)} · ${escapeHtml(top.plan)}</span>
        </div>
        <div class="mini-cust-score">${state.staleData ? rb.label.replace("Rule: ", "") : top.score + "/100"}</div>
      </div>
      <div class="mini-cust-reasons">
        ${top.reasons
          .map((r) => `<span class="reason-chip">${escapeHtml(r.label)}</span>`)
          .join("")}
      </div>
      <button type="button" class="btn btn-primary btn-sm" style="width:100%" data-open-customer="${top.id}">
        Inspect Profile &amp; Act →
      </button>
    `;

    // Donut SVG
    const total = state.customers.length || 1;
    const hRaw = state.customers.filter((c) => c.score >= 70).length;
    const circ = 2 * Math.PI * 56;
    const hLen = (hRaw / total) * circ;
    const mLen = (medCount / total) * circ;
    const lLen = (lowCount / total) * circ;

    document.getElementById("overview-donut").innerHTML = `
      <svg viewBox="0 0 150 150" width="158" height="158">
        <circle cx="75" cy="75" r="56" fill="none" stroke="#FAF0E4" stroke-width="20"></circle>
        <circle cx="75" cy="75" r="56" fill="none" stroke="#EECAC1" stroke-width="20"
          stroke-dasharray="${hLen} ${circ}" stroke-dashoffset="0" transform="rotate(-90 75 75)"></circle>
        <circle cx="75" cy="75" r="56" fill="none" stroke="#B56455" stroke-width="20" stroke-opacity="0.45"
          stroke-dasharray="${mLen} ${circ}" stroke-dashoffset="${-hLen}" transform="rotate(-90 75 75)"></circle>
        <circle cx="75" cy="75" r="56" fill="none" stroke="#527553" stroke-width="20"
          stroke-dasharray="${lLen} ${circ}" stroke-dashoffset="${-(hLen + mLen)}" transform="rotate(-90 75 75)"></circle>
        <text x="75" y="72" text-anchor="middle" font-family="Fraunces, serif" font-size="26" font-weight="700" fill="#3C4D3E">${total}</text>
        <text x="75" y="92" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="11" fill="#527553" font-weight="600">Accounts</text>
      </svg>
    `;

    document.getElementById("overview-legend").innerHTML = `
      <div class="legend-item">
        <div class="legend-left">
          <span class="legend-swatch" style="background:#EECAC1"></span>
          <div><span class="legend-name">High Risk</span><span class="legend-sub">Score 70–100</span></div>
        </div>
        <span class="legend-count">${hRaw}</span>
      </div>
      <div class="legend-item">
        <div class="legend-left">
          <span class="legend-swatch" style="background:#B56455;opacity:0.55"></span>
          <div><span class="legend-name">Medium Risk</span><span class="legend-sub">Score 40–69</span></div>
        </div>
        <span class="legend-count">${medCount}</span>
      </div>
      <div class="legend-item">
        <div class="legend-left">
          <span class="legend-swatch" style="background:#527553"></span>
          <div><span class="legend-name">Low / Healthy</span><span class="legend-sub">Score 0–39</span></div>
        </div>
        <span class="legend-count">${lowCount}</span>
      </div>
    `;

    // Drivers bar chart
    const driverDefs = [
      { key: "usage", label: "Falling Usage / Bandwidth Drop", color: "#527553" },
      { key: "complaints", label: "Repeated Support Complaints", color: "#B56455" },
      { key: "payment", label: "Failed / Late Payments", color: "#3C4D3E" },
      { key: "inactivity", label: "App / Portal Inactivity (14+d)", color: "#D4A396" },
      { key: "contract", label: "Contract Renewal Friction", color: "#7B987C" }
    ];
    const driverCounts = driverDefs.map((d) => ({
      ...d,
      count: state.customers.filter((c) => c.tags.includes(d.key)).length
    }));
    const maxD = Math.max(...driverCounts.map((d) => d.count), 1);

    document.getElementById("overview-drivers").innerHTML = driverCounts
      .map(
        (d) => `
        <div class="bar-row">
          <div class="bar-row-head">
            <span>${d.label}</span>
            <strong>${d.count} accounts</strong>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${(d.count / maxD) * 100}%;background:${d.color}"></div>
          </div>
        </div>`
      )
      .join("");

    // Priority Preview Table (Top 5)
    const previewList = [...state.customers].sort((a, b) => b.score - a.score).slice(0, 5);
    document.getElementById("overview-priority-body").innerHTML = previewList
      .map((c) => renderCustomerRow(c, null, true))
      .join("");
  }

  function renderCustomerRow(c, rank, compact) {
    const rb = getRuleBasedFlag(c);
    const band = getBand(c.score);
    const scoreMarkup = state.staleData
      ? `<span class="pill pill-risk-${rb.level}">${rb.label}</span><div class="muted-xs" style="margin-top:4px">${escapeHtml(rb.hits.join(" · "))}</div>`
      : `<div class="score-cell">
           <div class="score-num-row">
             <span class="score-num">${c.score}/100</span>
             <span class="muted-xs">${band.toUpperCase()}</span>
           </div>
           <div class="score-bar-track">
             <div class="score-bar-fill" style="width:${c.score}%;background:${getScoreColor(c.score)}"></div>
           </div>
         </div>`;

    return `
      <tr>
        ${compact ? "" : `<td><span class="rank-num">#${rank}</span></td>`}
        <td>
          <div class="cust-cell">
            <div class="cust-avatar ${band === "low" ? "cust-avatar-sage" : ""}">${initials(c.name)}</div>
            <div>
              <span class="cust-name">${escapeHtml(c.name)}</span>
              <span class="cust-id">${escapeHtml(c.id)} · ${escapeHtml(c.city)}</span>
            </div>
          </div>
        </td>
        <td>
          <div>${escapeHtml(c.plan)}</div>
          ${compact ? "" : `<span class="cust-id">${formatINR(c.mrr)} / mo</span>`}
        </td>
        <td>${scoreMarkup}</td>
        <td>
          <div class="reason-chips">
            ${c.reasons.slice(0, compact ? 2 : 3).map((r) => `<span class="reason-chip">${escapeHtml(r.label)}</span>`).join("")}
          </div>
        </td>
        <td><span class="pill ${getStatusPillClass(c.status)}">${escapeHtml(c.status)}</span></td>
        <td>
          <button type="button" class="btn btn-outline btn-sm" data-open-customer="${c.id}">Open</button>
        </td>
      </tr>
    `;
  }

  // Render: RANKED CALL LIST
  function renderQueue() {
    document.getElementById("queue-score-col").textContent = state.staleData ? "Rule Backup Flag" : "Risk Score";
    document.getElementById("queue-mode-note").textContent = state.staleData
      ? "⚠ Data feed stale (>24h) — displaying simple Rule-Based Backup flags instead of ML scores"
      : "Ranked by daily ML churn probability (0–100) · Actionable top-list view";
    const backupPill = document.getElementById("queue-backup-pill");
    backupPill.textContent = state.staleData ? "Rule-Based Backup Active" : "ML Model Active";
    backupPill.className = "pill " + (state.staleData ? "pill-blush" : "pill-sage");

    const q = queueFilters.search.trim().toLowerCase();
    let rows = state.customers.filter((c) => {
      if (q) {
        const hay = `${c.name} ${c.id} ${c.plan} ${c.city} ${c.reasons.map((r) => r.label).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (queueFilters.band === "high" && c.score < 70) return false;
      if (queueFilters.band === "medium" && (c.score < 40 || c.score >= 70)) return false;
      if (queueFilters.band === "low" && c.score >= 40) return false;
      if (queueFilters.band === "pending" && c.status !== "Follow-Up Scheduled" && c.status !== "Unreachable") return false;
      if (queueFilters.band === "dnc" && c.consent !== "Opted Out (DNC)") return false;
      if (queueFilters.reason !== "all" && !c.tags.includes(queueFilters.reason)) return false;
      return true;
    });

    rows.sort((a, b) => {
      if (queueFilters.sort === "score-asc") return a.score - b.score;
      if (queueFilters.sort === "value-desc") return b.mrr - a.mrr;
      if (queueFilters.sort === "name-asc") return a.name.localeCompare(b.name);
      return b.score - a.score;
    });

    document.getElementById("queue-count-title").textContent = `Showing ${rows.length} of ${state.customers.length} customers`;
    document.getElementById("queue-body").innerHTML = rows
      .map((c, idx) => renderCustomerRow(c, idx + 1, false))
      .join("");
    document.getElementById("queue-empty").classList.toggle("is-hidden", rows.length > 0);

    // Sync filter chip UI
    document.querySelectorAll("#queue-band-chips .filter-chip").forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.band === queueFilters.band);
    });
  }

  // Render: CUSTOMER RISK PROFILE
  function renderProfile() {
    const sel = document.getElementById("profile-selector");
    sel.innerHTML = [...state.customers]
      .sort((a, b) => b.score - a.score)
      .map(
        (c) =>
          `<option value="${c.id}" ${c.id === selectedCustomerId ? "selected" : ""}>${escapeHtml(c.name)} (${c.score}/100 · ${escapeHtml(c.status)})</option>`
      )
      .join("");

    const c = getCustomerById(selectedCustomerId);
    const isDNC = c.consent === "Opted Out (DNC)";
    const rb = getRuleBasedFlag(c);
    const band = getBand(c.score);
    const gaugeCirc = 2 * Math.PI * 34;
    const gaugeDash = (c.score / 100) * gaugeCirc;

    // Usage Trend SVG Line
    const pts = c.usageTrend;
    const maxP = Math.max(...pts, 100);
    const stepX = 320 / (pts.length - 1);
    const polyPts = pts.map((v, i) => `${20 + i * stepX},${90 - (v / maxP) * 70}`).join(" ");
    const labels = ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Now"];

    document.getElementById("profile-container").innerHTML = `
      <div class="profile-grid">
        <div class="profile-stack">
          <article class="panel profile-header-card">
            <div class="profile-identity">
              <div class="profile-big-avatar">${initials(c.name)}</div>
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <h2>${escapeHtml(c.name)}</h2>
                  <span class="pill ${getStatusPillClass(c.status)}">${escapeHtml(c.status)}</span>
                </div>
                <div class="profile-meta-line">
                  <span>ID: <strong>${escapeHtml(c.id)}</strong></span>
                  <span>• ${escapeHtml(c.plan)} (${formatINR(c.mrr)}/mo)</span>
                  <span>• ${c.tenureMonths} months tenure</span>
                  <span>• ${escapeHtml(c.city)}</span>
                </div>
              </div>
            </div>

            <div class="gauge-box">
              ${
                state.staleData
                  ? `<div class="gauge-copy">
                       <span class="pill pill-risk-${rb.level}" style="margin-bottom:4px">${rb.label}</span>
                       <strong>Rule-Based Backup</strong>
                       <span>${escapeHtml(rb.hits.join(", "))}</span>
                     </div>`
                  : `<svg class="gauge-svg" viewBox="0 0 84 84">
                       <circle cx="42" cy="42" r="34" fill="none" stroke="#FAF0E4" stroke-width="9"></circle>
                       <circle cx="42" cy="42" r="34" fill="none" stroke="${getScoreColor(c.score)}" stroke-width="9"
                         stroke-linecap="round" stroke-dasharray="${gaugeDash} ${gaugeCirc}" transform="rotate(-90 42 42)"></circle>
                       <text x="42" y="40" text-anchor="middle" font-family="Fraunces, serif" font-size="20" font-weight="700" fill="#3C4D3E">${c.score}</text>
                       <text x="42" y="54" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="9" font-weight="700" fill="#527553">/100</text>
                     </svg>
                     <div class="gauge-copy">
                       <strong>${band.toUpperCase()} RISK</strong>
                       <span>${c.score !== c.initialScore ? `Was ${c.initialScore}/100` : "Daily ML churn score"}</span>
                     </div>`
              }
            </div>
          </article>

          ${
            isDNC
              ? `<div class="dnc-alert-box" role="alert">
                   <span style="font-size:1.25rem">🔒</span>
                   <div>
                     <strong>DPDP Act 2023 Consent Hold — Do Not Contact</strong>
                     <span>This subscriber opted out of retention calls and promotional SMS. Direct outreach controls are locked. You may only log an internal compliance review.</span>
                   </div>
                 </div>`
              : ""
          }

          <article class="panel">
            <div class="panel-head">
              <div>
                <h3>Top 3 Plain-Language Churn Reasons</h3>
                <p>Explainable drivers behind this account’s risk score</p>
              </div>
              <span class="pill pill-cream">Gate 2: Explainable</span>
            </div>
            <div class="reasons-grid">
              ${c.reasons
                .map(
                  (r, i) => `
                  <div class="reason-detail-card">
                    <span class="reason-rank">Reason #${i + 1}</span>
                    <strong>${escapeHtml(r.label)}</strong>
                    <p>${escapeHtml(r.detail)}</p>
                  </div>`
                )
                .join("")}
            </div>
          </article>

          <div class="suggested-action-card">
            <span class="eyebrow">Recommended Next Step</span>
            <h4>${isDNC ? "Internal Review Only (No Outreach)" : "Human-Reviewed Retention Action"}</h4>
            <p>${escapeHtml(c.suggestedAction)}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn btn-primary btn-sm" id="mock-call-btn" ${isDNC ? "disabled" : ""}>
                ${isDNC ? "Call Blocked (DNC)" : "Start Call Script"}
              </button>
              <button type="button" class="btn btn-secondary btn-sm" id="mock-sms-btn" ${isDNC ? "disabled" : ""}>
                ${isDNC ? "SMS Blocked (DNC)" : "Send Approved SMS Link"}
              </button>
            </div>
          </div>

          <article class="panel">
            <div class="panel-head">
              <div>
                <h3>Usage Trend (6-Week Relative Index)</h3>
                <p>Current weekly consumption vs historical baseline</p>
              </div>
              <span class="pill ${c.usageDropPct >= 30 ? "pill-risk-high" : "pill-risk-low"}">
                ${c.usageDropPct > 0 ? `Down ${c.usageDropPct}%` : "Stable"}
              </span>
            </div>
            <div class="usage-chart-wrap">
              <svg viewBox="0 0 360 118" style="width:100%;height:auto;display:block">
                <line x1="20" y1="20" x2="340" y2="20" stroke="rgba(60,77,62,0.1)" stroke-dasharray="4 4"/>
                <line x1="20" y1="55" x2="340" y2="55" stroke="rgba(60,77,62,0.1)" stroke-dasharray="4 4"/>
                <line x1="20" y1="90" x2="340" y2="90" stroke="rgba(60,77,62,0.16)"/>
                <polyline fill="none" stroke="${c.usageDropPct >= 30 ? "#B56455" : "#527553"}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${polyPts}"/>
                ${pts
                  .map(
                    (v, i) => `
                    <circle cx="${20 + i * stepX}" cy="${90 - (v / maxP) * 70}" r="4.5" fill="#FFF3E7" stroke="${c.usageDropPct >= 30 ? "#B56455" : "#527553"}" stroke-width="2.5"/>
                    <text x="${20 + i * stepX}" y="110" text-anchor="middle" font-size="10" fill="#3C4D3E" opacity="0.72">${labels[i]}</text>`
                  )
                  .join("")}
              </svg>
            </div>
          </article>
        </div>

        <div class="profile-stack">
          <article class="panel">
            <div class="panel-head">
              <div>
                <h3>Log Retention Outcome</h3>
                <p>Updates dashboard KPIs &amp; Manager view live</p>
              </div>
              <span class="pill pill-sage">${escapeHtml(getActorLabel())}</span>
            </div>

            <form id="outcome-form" class="outcome-form">
              <div class="outcome-options">
                <label class="outcome-radio ${isDNC ? "is-disabled" : ""}">
                  <input type="radio" name="outcome" value="Retained" ${isDNC ? "disabled" : "checked"} />
                  <div>
                    <strong>Retained</strong>
                    <span>Issue resolved; lowers risk score &amp; increments Customers Saved.</span>
                  </div>
                </label>
                <label class="outcome-radio ${isDNC ? "is-disabled" : ""}">
                  <input type="radio" name="outcome" value="Follow-Up Scheduled" ${isDNC ? "disabled" : ""} />
                  <div>
                    <strong>Follow-Up Scheduled</strong>
                    <span>Keeps customer in active callback list.</span>
                  </div>
                </label>
                <label class="outcome-radio ${isDNC ? "is-disabled" : ""}">
                  <input type="radio" name="outcome" value="Unreachable" ${isDNC ? "disabled" : ""} />
                  <div>
                    <strong>Customer Unreachable</strong>
                    <span>Auto-queues SMS retry in 3 days inside Recovery Center.</span>
                  </div>
                </label>
                <label class="outcome-radio">
                  <input type="radio" name="outcome" value="False Alarm" ${isDNC ? "checked" : ""} />
                  <div>
                    <strong>${isDNC ? "Internal Compliance Review" : "False Alarm"}</strong>
                    <span>${isDNC ? "Safe non-contact log stored for audit." : "Logs feedback for monthly ML model retraining."}</span>
                  </div>
                </label>
                <label class="outcome-radio ${isDNC ? "is-disabled" : ""}">
                  <input type="radio" name="outcome" value="Churned" ${isDNC ? "disabled" : ""} />
                  <div>
                    <strong>Churned / Cancelled</strong>
                    <span>Records cancellation reason for analysis.</span>
                  </div>
                </label>
              </div>

              <div>
                <label for="outcome-note" class="muted-xs" style="display:block;margin-bottom:5px;font-weight:600">Agent Note (optional)</label>
                <textarea id="outcome-note" class="form-textarea" placeholder="e.g., Fixed router issue and waived late fee once...">${escapeHtml(c.lastNote || "")}</textarea>
              </div>

              <button type="submit" class="btn btn-primary" style="width:100%">Save Outcome &amp; Update Score</button>
            </form>
          </article>

          <article class="panel">
            <h3 style="margin:0 0 12px;font-size:1.02rem">Account Signals</h3>
            <div class="fact-grid">
              <div class="fact-box"><span>Consent Status</span><strong>${escapeHtml(c.consent)}</strong></div>
              <div class="fact-box"><span>Days Since Login</span><strong>${c.daysSinceLogin} days</strong></div>
              <div class="fact-box"><span>Complaints (30d)</span><strong>${c.complaints30d} tickets</strong></div>
              <div class="fact-box"><span>Failed Payments</span><strong>${c.failedPayments} events</strong></div>
            </div>
          </article>

          <article class="panel">
            <h3 style="margin:0 0 14px;font-size:1.02rem">Recent Account Timeline</h3>
            <div class="timeline-list">
              ${c.timeline
                .map(
                  (ev) => `
                  <div class="timeline-item">
                    <span class="timeline-dot ${ev.warn ? "timeline-dot-warn" : ""}"></span>
                    <div>
                      <strong>${escapeHtml(ev.title)}</strong>
                      <span>${escapeHtml(ev.date)} — ${escapeHtml(ev.desc)}</span>
                    </div>
                  </div>`
                )
                .join("")}
            </div>
          </article>
        </div>
      </div>
    `;

    // Bind profile-specific controls
    const callBtn = document.getElementById("mock-call-btn");
    if (callBtn && !isDNC) {
      callBtn.addEventListener("click", () =>
        showToast(`Call script ready for ${c.name}: lead with "${c.reasons[0].label}".`)
      );
    }
    const smsBtn = document.getElementById("mock-sms-btn");
    if (smsBtn && !isDNC) {
      smsBtn.addEventListener("click", () =>
        showToast(`Simulated SMS link sent to ${c.name} (no real SMS dispatched).`)
      );
    }

    document.getElementById("outcome-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const chosen = e.target.querySelector('input[name="outcome"]:checked');
      if (!chosen) return;
      const outcome = chosen.value;
      const note = document.getElementById("outcome-note").value.trim();

      applyOutcome(c, outcome, note, isDNC);
    });
  }

  function applyOutcome(customer, outcome, note, isDNC) {
    const oldScore = customer.score;
    let actionLabel = outcome;
    let detail = note || `Updated via Customer Risk Profile.`;

    if (isDNC) {
      actionLabel = "Internal Review";
      detail = note || "Compliance review logged without contacting opted-out subscriber.";
      customer.lastNote = detail;
    } else {
      customer.status = outcome;
      customer.lastNote = note;
      if (outcome === "Retained") {
        customer.score = Math.max(18, Math.round(customer.score * 0.4));
        detail = note || `Customer saved! Risk recalculated from ${oldScore} → ${customer.score}.`;
      } else if (outcome === "Unreachable") {
        detail = note || "No answer — SMS retry automatically queued in 3 days.";
      } else if (outcome === "False Alarm") {
        customer.score = Math.max(22, customer.score - 24);
        detail = note || "Saved to monthly ML retraining feedback log.";
      } else if (outcome === "Follow-Up Scheduled") {
        detail = note || "Callback kept active in retention queue.";
      } else if (outcome === "Churned") {
        detail = note || "Account cancelled; retained for churn driver analysis.";
      }
    }

    customer.timeline.unshift({
      date: "Today (Live)",
      title: `Outcome: ${actionLabel}`,
      desc: detail,
      warn: outcome === "Unreachable" || outcome === "Churned"
    });

    state.activityLog.unshift({
      time: "Just now",
      actor: getActorLabel(),
      customer: `${customer.name} (${customer.id})`,
      action: actionLabel,
      detail
    });

    saveState();
    syncUI();
    showToast(`Saved "${actionLabel}" for ${customer.name}. Dashboard updated live!`);
  }

  // Render: RECOVERY & EDGE CASES
  function renderRecovery() {
    const staleCard = document.getElementById("edge-stale-card");
    staleCard.classList.toggle("is-triggered", state.staleData);
    document.getElementById("edge-stale-status").textContent = state.staleData ? "ACTIVE (>24h late)" : "Normal";
    document.getElementById("edge-stale-btn").textContent = state.staleData
      ? "Restore Live Data Feed"
      : "Trigger Stale Data Warning";
    const backupBadge = document.getElementById("backup-rules-badge");
    backupBadge.textContent = state.staleData ? "ACTIVE FALLBACK" : "Standby";
    backupBadge.className = "pill " + (state.staleData ? "pill-risk-high" : "pill-blush");

    const unreach = state.customers.filter((c) => c.status === "Unreachable");
    const falseAlarms = state.customers.filter((c) => c.status === "False Alarm");

    document.getElementById("edge-unreach-count").textContent = `${unreach.length} queued`;
    document.getElementById("edge-false-count").textContent = `${falseAlarms.length} logged`;

    document.getElementById("retry-queue-list").innerHTML = unreach.length
      ? unreach
          .map(
            (c) => `
            <div class="stack-item">
              <div>
                <strong>${escapeHtml(c.name)} (${escapeHtml(c.id)})</strong>
                <span>Auto SMS retry scheduled in 3 days · Score ${c.score}/100</span>
              </div>
              <div style="display:flex;gap:6px">
                <button type="button" class="btn btn-outline btn-sm" data-retry-now="${c.id}">Mark Reached</button>
                <button type="button" class="btn btn-secondary btn-sm" data-open-customer="${c.id}">Profile</button>
              </div>
            </div>`
          )
          .join("")
      : `<div class="muted-xs" style="padding:10px 0">No unreachable accounts queued right now. Mark any customer "Unreachable" to test auto-scheduling.</div>`;

    document.getElementById("false-alarm-list").innerHTML = falseAlarms.length
      ? falseAlarms
          .map(
            (c) => `
            <div class="stack-item">
              <div>
                <strong>${escapeHtml(c.name)} (${escapeHtml(c.id)})</strong>
                <span>${escapeHtml(c.lastNote || "Flagged as false alarm for monthly model retraining.")}</span>
              </div>
              <span class="pill pill-sage">Queued for Retrain</span>
            </div>`
          )
          .join("")
      : `<div class="muted-xs" style="padding:10px 0">No false alarms logged yet.</div>`;
  }

  // Render: MANAGER INSIGHTS
  function renderInsights() {
    const retained = state.customers.filter((c) => c.status === "Retained");
    const atRisk = getHighRiskCustomers();
    const savedMRR = retained.reduce((s, c) => s + c.mrr, 0);
    const riskMRR = atRisk.reduce((s, c) => s + c.mrr, 0);

    document.getElementById("ins-mrr-saved").textContent = formatINR(savedMRR);
    document.getElementById("ins-mrr-risk").textContent = formatINR(riskMRR);

    const outcomeDefs = [
      { key: "Pending Review", color: "#B56455" },
      { key: "Retained", color: "#527553" },
      { key: "Follow-Up Scheduled", color: "#3C4D3E" },
      { key: "Unreachable", color: "#D4A396" },
      { key: "False Alarm", color: "#8BA58B" },
      { key: "Do Not Contact", color: "#6F4E47" }
    ];
    const counts = outcomeDefs.map((o) => ({
      ...o,
      count: state.customers.filter((c) => c.status === o.key).length
    }));
    const maxO = Math.max(...counts.map((c) => c.count), 1);

    document.getElementById("insights-outcomes-chart").innerHTML = counts
      .map(
        (o) => `
        <div class="bar-row">
          <div class="bar-row-head">
            <span>${o.key}</span>
            <strong>${o.count}</strong>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${(o.count / maxO) * 100}%;background:${o.color}"></div>
          </div>
        </div>`
      )
      .join("");

    document.getElementById("activity-log-list").innerHTML = state.activityLog
      .slice(0, 12)
      .map(
        (item) => `
        <div class="activity-item">
          <div class="activity-left">
            <span class="pill ${getStatusPillClass(item.action)}">${escapeHtml(item.action)}</span>
            <div>
              <strong>${escapeHtml(item.customer)}</strong>
              <span>${escapeHtml(item.detail)}</span>
            </div>
          </div>
          <span class="muted-xs">${escapeHtml(item.actor)} · ${escapeHtml(item.time)}</span>
        </div>`
      )
      .join("");
  }

  // Modal helpers
  function openModal(id) {
    document.getElementById(id).classList.remove("is-hidden");
  }
  function closeModal(id) {
    document.getElementById(id).classList.add("is-hidden");
  }

  // Global Event Binding
  function bindEvents() {
    // Entry role options
    document.querySelectorAll(".role-option").forEach((btn) => {
      btn.addEventListener("click", () => enterRole(btn.dataset.role));
    });

    // Sidebar nav
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    // Mobile sidebar drawer
    document.getElementById("open-sidebar-btn").addEventListener("click", () => {
      document.getElementById("sidebar").classList.add("is-open");
      document.getElementById("sidebar-backdrop").classList.add("is-open");
    });
    document.getElementById("close-sidebar-btn").addEventListener("click", () => {
      document.getElementById("sidebar").classList.remove("is-open");
      document.getElementById("sidebar-backdrop").classList.remove("is-open");
    });
    document.getElementById("sidebar-backdrop").addEventListener("click", () => {
      document.getElementById("sidebar").classList.remove("is-open");
      document.getElementById("sidebar-backdrop").classList.remove("is-open");
    });

    // Switch role & reset
    document.getElementById("switch-role-btn").addEventListener("click", () => {
      document.getElementById("app-shell").classList.add("is-hidden");
      document.getElementById("role-screen").classList.remove("is-hidden");
    });
    document.getElementById("role-quick-toggle").addEventListener("click", toggleRole);
    document.getElementById("reset-demo-btn").addEventListener("click", resetState);

    // Stale data toggles
    document.getElementById("toggle-stale-btn").addEventListener("click", () => toggleStaleData());
    document.getElementById("restore-feed-btn").addEventListener("click", () => toggleStaleData(false));
    document.getElementById("edge-stale-btn").addEventListener("click", () => toggleStaleData());

    // Edge case helper buttons
    document.getElementById("edge-demo-unreach-btn").addEventListener("click", () => {
      const target = state.customers.find((c) => c.status === "Unreachable") || state.customers[0];
      openCustomerProfile(target.id);
    });
    document.getElementById("edge-demo-false-btn").addEventListener("click", () => {
      document.getElementById("false-alarm-panel").scrollIntoView({ behavior: "smooth" });
    });
    document.getElementById("edge-open-dnc-btn").addEventListener("click", () => {
      const dnc = state.customers.find((c) => c.consent === "Opted Out (DNC)");
      if (dnc) openCustomerProfile(dnc.id);
    });

    // Queue filters
    document.getElementById("queue-search").addEventListener("input", (e) => {
      queueFilters.search = e.target.value;
      renderQueue();
    });
    document.getElementById("queue-reason-filter").addEventListener("change", (e) => {
      queueFilters.reason = e.target.value;
      renderQueue();
    });
    document.getElementById("queue-sort").addEventListener("change", (e) => {
      queueFilters.sort = e.target.value;
      renderQueue();
    });
    document.querySelectorAll("#queue-band-chips .filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        queueFilters.band = chip.dataset.band;
        renderQueue();
      });
    });
    document.getElementById("clear-queue-filters").addEventListener("click", () => {
      queueFilters = { search: "", band: "all", reason: "all", sort: "score-desc" };
      document.getElementById("queue-search").value = "";
      document.getElementById("queue-reason-filter").value = "all";
      document.getElementById("queue-sort").value = "score-desc";
      renderQueue();
    });

    // Profile quick jump
    document.getElementById("profile-selector").addEventListener("change", (e) => {
      selectedCustomerId = e.target.value;
      renderProfile();
    });

    // Modals
    document.getElementById("open-email-preview-btn").addEventListener("click", () => openModal("email-modal"));
    document.getElementById("email-open-queue-btn").addEventListener("click", () => {
      closeModal("email-modal");
      queueFilters.band = "high";
      switchView("queue");
    });
    document.getElementById("open-checklist-btn").addEventListener("click", () => openModal("checklist-modal"));
    document.getElementById("open-checklist-entry").addEventListener("click", () => openModal("checklist-modal"));

    document.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", () => closeModal(el.dataset.closeModal));
    });

    document.querySelectorAll(".modal-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".modal-tab").forEach((t) => t.classList.remove("is-active"));
        document.querySelectorAll(".modal-tab-panel").forEach((p) => p.classList.remove("is-active"));
        tab.classList.add("is-active");
        document.getElementById(`mtab-${tab.dataset.mtab}`).classList.add("is-active");
      });
    });

    // Delegated clicks for dynamic elements
    document.addEventListener("click", (e) => {
      const jump = e.target.closest("[data-jump]");
      if (jump) {
        if (jump.dataset.jump === "queue-high") {
          queueFilters.band = "high";
          switchView("queue");
        } else {
          switchView(jump.dataset.jump);
        }
        return;
      }

      const openCust = e.target.closest("[data-open-customer]");
      if (openCust) {
        openCustomerProfile(openCust.dataset.openCustomer);
        return;
      }

      const retryBtn = e.target.closest("[data-retry-now]");
      if (retryBtn) {
        const cust = getCustomerById(retryBtn.dataset.retryNow);
        cust.status = "Follow-Up Scheduled";
        cust.timeline.unshift({
          date: "Today (Live)",
          title: "SMS Retry Reached Customer",
          desc: "Moved from unreachable queue to Follow-Up Scheduled.",
          warn: false
        });
        state.activityLog.unshift({
          time: "Just now",
          actor: getActorLabel(),
          customer: `${cust.name} (${cust.id})`,
          action: "Follow-Up Scheduled",
          detail: "SMS retry succeeded — moved back to active follow-up list."
        });
        saveState();
        syncUI();
        showToast(`${cust.name} marked reached & moved to Follow-Up Scheduled.`);
      }
    });

    // ESC closes modals
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal("email-modal");
        closeModal("checklist-modal");
      }
    });
  }

  // Init
  bindEvents();
  document.getElementById("entry-high-count").textContent = getHighRiskCustomers().length;
})();

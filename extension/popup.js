const DEFAULT_CFG = {
  enabled: true,
  mode: "wm_only",
  effort: "extended",
  showBadge: true,
};

const elEnabled = document.getElementById("enabled");
const elMode = document.getElementById("mode");
const elEffort = document.getElementById("effort");
const elShowBadge = document.getElementById("showBadge");
const elLastReq = document.getElementById("lastReqBox");

function renderLastReq(lr) {
  if (!lr) {
    elLastReq.innerHTML =
      '<span class="muted">No requests yet. Send a message on chatgpt.com to verify.</span>';
    return;
  }
  const dt = new Date(lr.ts || Date.now());
  const hh = String(dt.getHours()).padStart(2, "0");
  const mm = String(dt.getMinutes()).padStart(2, "0");
  const ss = String(dt.getSeconds()).padStart(2, "0");
  const tag = lr.rewritten
    ? '<span class="ok">✅ Rewritten to Pure Chat</span>'
    : '<span class="muted">➡️ Passed Through</span>';
  elLastReq.innerHTML = `
    <div>${tag} <span class="muted">(${hh}:${mm}:${ss})</span></div>
    <div>Original: <code>${lr.origModel}</code></div>
    <div>Sent: <code>${lr.finalModel}</code> · <code>${lr.effort}</code></div>
  `;
}

function saveCfg() {
  const cfg = {
    enabled: elEnabled.checked,
    mode: elMode.value,
    effort: elEffort.value,
    showBadge: elShowBadge.checked,
  };
  chrome.storage.local.set({ cfg });
}

chrome.storage.local.get(["cfg", "lastReq"], (res) => {
  const cfg = Object.assign({}, DEFAULT_CFG, (res && res.cfg) || {});
  elEnabled.checked = !!cfg.enabled;
  elMode.value = cfg.mode || "wm_only";
  elEffort.value = cfg.effort || "extended";
  elShowBadge.checked = cfg.showBadge !== false;
  renderLastReq(res && res.lastReq);
});

elEnabled.addEventListener("change", saveCfg);
elMode.addEventListener("change", saveCfg);
elEffort.addEventListener("change", saveCfg);
elShowBadge.addEventListener("change", saveCfg);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.lastReq) {
    renderLastReq(changes.lastReq.newValue);
  }
});

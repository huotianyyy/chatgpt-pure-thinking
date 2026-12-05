(() => {
  const DEFAULT_CFG = {
    enabled: true,
    mode: "wm_only",
    effort: "extended",
    showBadge: true,
  };

  function pushCfgToMain(cfg) {
    const merged = Object.assign({}, DEFAULT_CFG, cfg || {});
    try {
      document.documentElement.dataset.chatgptPureCfg = JSON.stringify(merged);
    } catch (_) {}
    window.postMessage(
      { source: "CHATGPT_PURE_ISOLATED", type: "CFG_UPDATE", payload: merged },
      "*"
    );
  }

  chrome.storage.local.get(["cfg"], (res) => {
    pushCfgToMain(res && res.cfg ? res.cfg : DEFAULT_CFG);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.cfg) {
      pushCfgToMain(changes.cfg.newValue);
    }
  });

  window.addEventListener("message", (ev) => {
    if (ev.source !== window || !ev.data) return;
    if (ev.data.source === "CHATGPT_PURE_MAIN" && ev.data.type === "LAST_REQ") {
      chrome.storage.local.set({ lastReq: ev.data.payload });
    }
  });
})();

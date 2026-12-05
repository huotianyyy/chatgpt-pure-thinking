(() => {
  if (window.__chatgptPureThinkingInstalled) return;
  window.__chatgptPureThinkingInstalled = true;

  // 默认配置：仅拦截合并版默认 Work Mode (-wm) 与默认路由，保留 Sol / Astra / Instant
  const DEFAULT_CFG = {
    enabled: true,
    mode: "wm_only", // "wm_only" | "force_all"
    effort: "extended", // "extended" | "standard" | "keep"
    showBadge: true,
  };

  let cfg = Object.assign({}, DEFAULT_CFG);
  let lastReq = null;
  let badgeEl = null;

  function loadInitialCfg() {
    try {
      const raw = document.documentElement.dataset.chatgptPureCfg;
      if (raw) {
        cfg = Object.assign({}, DEFAULT_CFG, JSON.parse(raw));
      }
    } catch (_) {}
  }

  function renderBadge() {
    if (!document.body) return;
    if (!cfg.showBadge) {
      if (badgeEl) {
        badgeEl.remove();
        badgeEl = null;
      }
      return;
    }
    if (!badgeEl) {
      badgeEl = document.createElement("div");
      badgeEl.id = "chatgpt-pure-thinking-badge";
      Object.assign(badgeEl.style, {
        position: "fixed",
        right: "14px",
        bottom: "12px",
        zIndex: "99999",
        padding: "4px 10px",
        borderRadius: "999px",
        fontSize: "11px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif",
        lineHeight: "1.4",
        pointerEvents: "auto",
        cursor: "pointer",
        userSelect: "none",
        transition: "opacity 0.2s ease",
        opacity: "0.78",
        boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
        backdropFilter: "blur(6px)",
      });
      badgeEl.title = "Click to hide badge for this tab (toggle in extension popup)";
      badgeEl.addEventListener("mouseenter", () => {
        if (badgeEl) badgeEl.style.opacity = "1";
      });
      badgeEl.addEventListener("mouseleave", () => {
        if (badgeEl) badgeEl.style.opacity = "0.78";
      });
      badgeEl.addEventListener("click", () => {
        if (badgeEl) badgeEl.style.display = "none";
      });
      document.body.appendChild(badgeEl);
    }

    if (cfg.enabled) {
      badgeEl.style.background = "rgba(16, 163, 127, 0.90)";
      badgeEl.style.color = "#ffffff";
      const effText = cfg.effort === "keep" ? "slider" : cfg.effort;
      if (lastReq && lastReq.rewritten) {
        badgeEl.textContent = `✓ Pure 6.2 Thinking (${lastReq.effort || effText})`;
      } else {
        badgeEl.textContent = `⚡ Pure 6.2 Thinking · ${effText}`;
      }
    } else {
      badgeEl.style.background = "rgba(90, 90, 95, 0.85)";
      badgeEl.style.color = "#f2f2f2";
      badgeEl.textContent = "⏸ Pure Thinking Paused";
    }
  }

  function ensureBadgeMounted() {
    if (document.body) {
      renderBadge();
    } else {
      window.addEventListener("DOMContentLoaded", renderBadge, { once: true });
    }
  }

  window.addEventListener("message", (ev) => {
    if (ev.source !== window || !ev.data) return;
    if (ev.data.source === "CHATGPT_PURE_ISOLATED" && ev.data.type === "CFG_UPDATE") {
      cfg = Object.assign({}, DEFAULT_CFG, ev.data.payload || {});
      renderBadge();
    }
  });

  function shouldRewriteModel(origModel) {
    if (!cfg.enabled) return false;
    if (!origModel || typeof origModel !== "string") return false;
    // 绝不拦截不消耗共享池的 Instant
    if (origModel === "gpt-6-2-instant" || origModel.endsWith("-instant")) return false;
    if (cfg.mode === "force_all") {
      return origModel !== "gpt-6-2-thinking";
    }
    return (
      origModel === "gpt-6-2-thinking-wm" ||
      origModel === "gpt-6-2" ||
      origModel === "auto"
    );
  }

  loadInitialCfg();
  ensureBadgeMounted();

  const origFetch = window.fetch;
  window.fetch = async function (...args) {
    try {
      const input = args[0];
      const init = args[1];
      const url = typeof input === "string" ? input : (input && input.url) || "";
      const uPath = url.split("?")[0];
      const method = (
        (init && init.method) ||
        (input && typeof input !== "string" && input.method) ||
        "GET"
      ).toUpperCase();

      const isPrepare = method === "POST" && uPath.endsWith("/conversation/prepare");
      const isSend =
        method === "POST" &&
        (uPath.endsWith("/backend-api/f/conversation") ||
          uPath.endsWith("/backend-api/conversation"));

      if ((isPrepare || isSend) && init && typeof init.body === "string") {
        const jb = JSON.parse(init.body);
        const origModel = jb.model || "";
        let rewritten = false;

        if (shouldRewriteModel(origModel)) {
          jb.model = "gpt-6-2-thinking";
          if (cfg.effort === "extended" || cfg.effort === "standard") {
            jb.thinking_effort = cfg.effort;
          }
          rewritten = true;
          args[1] = Object.assign({}, init, { body: JSON.stringify(jb) });
        } else if (cfg.enabled && origModel === "gpt-6-2-thinking") {
          if (cfg.effort === "extended" || cfg.effort === "standard") {
            jb.thinking_effort = cfg.effort;
            args[1] = Object.assign({}, init, { body: JSON.stringify(jb) });
          }
        }

        if (isSend) {
          lastReq = {
            ts: Date.now(),
            origModel: origModel || "(empty)",
            finalModel: jb.model || "(empty)",
            effort: jb.thinking_effort || "(default)",
            rewritten,
            enabled: cfg.enabled,
          };
          renderBadge();
          window.postMessage(
            { source: "CHATGPT_PURE_MAIN", type: "LAST_REQ", payload: lastReq },
            "*"
          );
        }
      }
    } catch (_) {
      // 异常时原样透传，不影响正常聊天
    }
    return origFetch.apply(this, args);
  };
})();

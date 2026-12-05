# ChatGPT Pure Thinking Switcher (`gpt-6-2-thinking`)

**Switch merged ChatGPT Work Mode (`gpt-6-2-thinking-wm`) back to pure Chat Thinking (`gpt-6-2-thinking`) on `chatgpt.com` — while keeping full SVG diagrams, dynamic layout cards, and inline images (`model_dil_v2`).**

**一键将合并版 ChatGPT 的默认 Work Mode（`gpt-6-2-thinking-wm`）切回纯旧版 Chat Thinking（`gpt-6-2-thinking`），同时完整保留新版网页端的 SVG 图表、动态卡片与实拍配图（`model_dil_v2`）。**

---

## Why This Exists / 为什么要做这个工具？

After OpenAI's December 2026 **Chat + Work merger** rollout, many ChatGPT Plus users noticed sudden quality degradation and missing Chat/Work toggles. Based on real network & API inspection, here is what actually changed under the hood:

2026 年 12 月 OpenAI 陆续推送 **Chat 与 Work 合并更新**后，很多 Plus 用户感觉回复质量明显下滑，且界面里彻底找不到旧版 Chat 切换开关。实测抓包与接口对比后，核心变化如下：

1. **The UI hides `gpt-6-2-thinking` and forces Work Mode (`-wm`)**  
   Merged web & desktop clients fetch `/backend-api/models?merged=true`, which removes pure `gpt-6-2-thinking` from the model picker and routes default chats to **`gpt-6-2-thinking-wm`** (`conversation_origin: "tpp"`).
   > 合并后的网页端与新版桌面端模型菜单改走 `merged=true`，直接移除了 `gpt-6-2-thinking`，把默认聊天强行路由进 `gpt-6-2-thinking-wm`（Work/`tpp` 管线）。

2. **Thinking effort tiers were stretched from 2 to 5 — and Plus is capped at tier 3**  
   Old `gpt-6-2-thinking` had 2 tiers (`standard`, `extended`), where `extended` was the top tier. Merged `-wm` models stretch this to 5 tiers (`min`, `standard`, `extended`, `xhigh`, `max`), while **Plus accounts are locked at tier 3 (`extended`)** — tiers 4 & 5 are locked behind higher plans. In side-by-side tests on identical queries, web search breadth also dropped noticeably (e.g. ~15 sources in pure Chat vs ~4 sources in `-wm`).
   > 旧版纯 Chat 只有 `standard / extended` 2 档（`extended` 即顶配）；新版 `-wm` 拉长成 5 档，但 **Plus 账号被硬锁在第 3 格**（第 4/5 格带锁）。同题对比中，纯 Chat 单轮搜索 15–16 站，合并 `-wm` 仅搜 4 站，且回复风格更偏简短客服腔。

3. **Why `ChatGPT Classic.app` alone isn't enough**  
   Installing legacy `ChatGPT Classic.app` restores pure `gpt-6-2-thinking`, **but** the older native client lacks the `model_dil_v2` renderer — so OpenAI's backend disables inline SVG diagrams, `<box>`/`<grid>` cards, and `<AsyncImage>` visuals (pure text/tables only). Also note: verified via `/backend-api/wham/usage`, pure `gpt-6-2-thinking` still deducts from the unified shared token pool (only `Instant` is exempt).
   > 回装旧版 `ChatGPT Classic.app` 虽能回到纯 `gpt-6-2-thinking`，但老客户端缺少 `model_dil_v2` 动态图文渲染器，服务端会主动关闭 SVG、动态卡片和配图（只吐纯文字）；同时实测确认 Classic 照样扣统一共享额度池（`/wham/usage`），没有独立旧池。

4. **The Best-of-Both-Worlds Fix**  
   OpenAI's backend `/backend-api/f/conversation` still accepts `model: "gpt-6-2-thinking"` directly. When sent from the modern `chatgpt.com` web frontend, you get:
   - ✅ **Pure Chat pipeline** (`resolved_model_slug: "gpt-6-2-thinking"`, `conversation_origin: null`)
   - ✅ **Full `model_dil_v2` rich layout** (`<svg>`, `<box>`, `<grid>`, `<AsyncImage>`, `<badge>`)
   - ✅ **Zero interference** with manually chosen `GPT-6.2 Sol`, `GPT-6.2 Astra`, or unmetered `Instant`

---

## Comparison / 三种用法实测对比

| Setup / 方案 | Model & Pipeline / 底层模型 | SVG & Dynamic Visual Cards (`model_dil_v2`) | Shared Quota Pool (`/wham/usage`) |
| :--- | :--- | :---: | :---: |
| New Desktop / Web Default | `gpt-6-2-thinking-wm` (`tpp` Work Mode) | ✅ Yes | Deducts |
| Legacy `ChatGPT Classic.app` | `gpt-6-2-thinking` (Pure Chat) | ❌ Disabled (`false`) | Deducts |
| **Web + This Extension** | **`gpt-6-2-thinking` (Pure Chat)** | **✅ Full (`true`)** | Deducts |
| `gpt-6-2-instant` | `gpt-6-2-instant` (Passed through) | ✅ Yes | Exempt (per OpenAI policy) |

---

## Installation (Chrome / Edge · 10 Seconds) / 安装方法

1. Clone or download this repository (`Code → Download ZIP` and unzip).
2. Open **`edge://extensions`** (Edge) or **`chrome://extensions`** (Chrome).
3. Enable **Developer mode / 开发人员模式**.
4. Click **Load unpacked / 加载解压缩的扩展** and select the **`extension/`** folder inside this repo.
5. Refresh **`https://chatgpt.com/`** — you will see a subtle green badge `⚡ Pure 6.2 Thinking · extended` at the bottom-right corner.

Click the extension toolbar icon anytime to:
- Toggle interception **ON / OFF** without refreshing
- Choose **Default Work (`-wm`) only** (keeps `Sol` / `Astra` / `Instant` untouched) or **Force all** (keeps `Instant` untouched)
- Switch reasoning effort (`extended` / `standard` / follow page slider)
- Inspect the **live receipt** of your latest sent request (`Original → Sent`)

---

## Privacy & Security / 隐私与安全

- **100% local, zero dependencies, ~150 lines of auditable JavaScript.**
- **Zero external network calls** — does not collect telemetry, chat content, cookies, or tokens.
- Only runs on `https://chatgpt.com/*` and only inspects the JSON `model` / `thinking_effort` fields on `POST /backend-api/f/conversation` (and `/conversation/prepare`).
- Automatically fails open (passes original request untouched) if any parsing error occurs.

## Disclaimer / 说明

- This extension relies on OpenAI's backend continuing to accept the `gpt-6-2-thinking` model slug. If OpenAI deprecates or remaps that slug server-side in the future, the switch will stop working.
- Using `gpt-6-2-thinking` still counts toward your account's shared ChatGPT/Codex token usage limits.

## License

MIT

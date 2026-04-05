// ── TableGrabber: Toast notification component ──────────────────────
// Injects a small, styled notification into the page DOM.

if (typeof window.__TG_TOAST === "undefined") {
  window.__TG_TOAST = true;

  /**
   * Show a toast message on the current page.
   *
   * @param {string} message  — Text to display
   * @param {"success"|"error"|"info"} type — Visual style
   * @param {number} durationMs — Auto-dismiss time (default 3000ms)
   */
  window.TG_showToast = function (message, type = "success", durationMs = 3000) {
    // Inject CSS once
    if (!document.getElementById("tg-toast-styles")) {
      const style = document.createElement("style");
      style.id = "tg-toast-styles";
      style.textContent = `
        @keyframes tg-slide-in {
          from { transform: translateX(120%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        @keyframes tg-slide-out {
          from { transform: translateX(0);    opacity: 1; }
          to   { transform: translateX(120%); opacity: 0; }
        }
        .tg-toast-container {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 2147483647;
          display: flex;
          flex-direction: column;
          gap: 8px;
          pointer-events: none;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }
        .tg-toast {
          pointer-events: auto;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          line-height: 1.4;
          color: #fff;
          box-shadow: 0 8px 32px rgba(0,0,0,0.25), 0 2px 8px rgba(0,0,0,0.15);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          animation: tg-slide-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          max-width: 380px;
          word-break: break-word;
        }
        .tg-toast.tg-toast--removing {
          animation: tg-slide-out 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .tg-toast--success {
          background: linear-gradient(135deg, rgba(34,197,94,0.92), rgba(22,163,74,0.92));
        }
        .tg-toast--error {
          background: linear-gradient(135deg, rgba(239,68,68,0.92), rgba(185,28,28,0.92));
        }
        .tg-toast--info {
          background: linear-gradient(135deg, rgba(59,130,246,0.92), rgba(37,99,235,0.92));
        }
        .tg-toast-icon {
          flex-shrink: 0;
          font-size: 18px;
        }
      `;
      document.documentElement.appendChild(style);
    }

    // Ensure container exists
    let container = document.querySelector(".tg-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "tg-toast-container";
      document.documentElement.appendChild(container);
    }

    // Choose icon
    const icons = { success: "✅", error: "❌", info: "ℹ️" };
    const icon = icons[type] || icons.info;

    // Create toast element
    const toast = document.createElement("div");
    toast.className = `tg-toast tg-toast--${type}`;
    toast.innerHTML = `<span class="tg-toast-icon">${icon}</span><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    // Auto-dismiss
    setTimeout(() => {
      toast.classList.add("tg-toast--removing");
      toast.addEventListener("animationend", () => toast.remove());
    }, durationMs);
  };

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
}

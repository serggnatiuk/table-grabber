// ── TableGrabber: Content Script ─────────────────────────────────────
// Injected into the active tab. Listens for messages from background.js,
// finds the nearest <table>, converts it, and copies to clipboard.

if (typeof window.__TG_CONTENT === "undefined") {
  window.__TG_CONTENT = true;

  // ── Track the last right-clicked element ──────────────────────────
  let lastContextTarget = null;

  document.addEventListener("contextmenu", (e) => {
    lastContextTarget = e.target;
  }, true);

  // ── Listen for commands from background.js ────────────────────────
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action !== "COPY_TABLE") return;

    const format = msg.format; // "markdown" or "csv"
    handleCopyTable(format);
  });

  /**
   * Main handler: find table → format → copy to clipboard.
   * @param {"markdown"|"csv"} format
   */
  async function handleCopyTable(format) {
    // 1. Find the nearest table
    const tableEl = findNearestTable();

    if (!tableEl) {
      window.TG_showToast("Table not found — right-click inside a table", "error");
      return;
    }

    // 2. Parse the table into structured data
    const data = window.TG_parseTable(tableEl);
    const totalRows = data.headers.length + data.body.length;

    if (totalRows === 0) {
      window.TG_showToast("Table is empty", "error");
      return;
    }

    // 3. Convert to the requested format
    let output;
    let formatLabel;

    if (format === "markdown") {
      output = window.TG_toMarkdown(data);
      formatLabel = "Markdown";
    } else {
      output = window.TG_toCsv(data);
      formatLabel = "CSV";
    }

    // 4. Copy to clipboard (with fallback)
    try {
      await navigator.clipboard.writeText(output);
      window.TG_showToast(
        `Copied ${totalRows} row${totalRows > 1 ? "s" : ""} as ${formatLabel}!`,
        "success"
      );
    } catch (clipboardErr) {
      console.warn("[TableGrabber] Clipboard write failed, using fallback:", clipboardErr);
      downloadAsFallback(output, format);
    }
  }

  /**
   * Find the nearest <table> element from the last right-click target
   * or from the focused element (for keyboard shortcuts).
   * For nested tables — returns the innermost one (closest to click point).
   *
   * @returns {HTMLTableElement|null}
   */
  function findNearestTable() {
    // Priority 1: from the right-click target
    if (lastContextTarget) {
      const table = lastContextTarget.closest("table");
      if (table) return table;
    }

    // Priority 2: from the focused element (keyboard shortcut case)
    if (document.activeElement && document.activeElement !== document.body) {
      const table = document.activeElement.closest("table");
      if (table) return table;
    }

    // Priority 3: if there is a selection, check if it's inside a table
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      const container = range.commonAncestorContainer;
      const el = container.nodeType === Node.ELEMENT_NODE
        ? container
        : container.parentElement;
      if (el) {
        const table = el.closest("table");
        if (table) return table;
      }
    }

    // Priority 4: if there's only one table on the page, use it
    const allTables = document.querySelectorAll("table");
    if (allTables.length === 1) {
      return allTables[0];
    }

    return null;
  }

  /**
   * Fallback: download the formatted data as a file when clipboard fails.
   * @param {string} content
   * @param {"markdown"|"csv"} format
   */
  function downloadAsFallback(content, format) {
    const ext      = format === "markdown" ? "md" : "csv";
    const mimeType = format === "markdown" ? "text/markdown" : "text/csv";
    const filename = `table-export.${ext}`;

    const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
    const url  = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href     = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();

    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 100);

    window.TG_showToast(
      `Table too large for clipboard — downloaded as ${filename}`,
      "info"
    );
  }
}

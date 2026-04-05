// ── TableGrabber: Pure formatting functions ─────────────────────────
// No side-effects. Converts a <table> DOM element into string[][] 
// and then into Markdown or CSV text.

// Guard against re-injection
if (typeof window.__TG_FORMATTERS === "undefined") {
  window.__TG_FORMATTERS = true;

  /**
   * Parse an HTML <table> element into a 2D string array.
   * Respects <thead>, <tbody>, <tfoot> ordering.
   * Strips excess whitespace and hidden elements.
   *
   * @param {HTMLTableElement} tableEl
   * @returns {{ headers: string[][], body: string[][] }}
   */
  window.TG_parseTable = function (tableEl) {
    const headers = [];
    const body    = [];

    // Process <thead> rows → headers
    const thead = tableEl.querySelector("thead");
    if (thead) {
      for (const tr of thead.querySelectorAll("tr")) {
        headers.push(extractRow(tr));
      }
    }

    // Process <tbody> rows → body  (multiple <tbody> is valid HTML)
    const tbodies = tableEl.querySelectorAll("tbody");
    if (tbodies.length > 0) {
      for (const tbody of tbodies) {
        for (const tr of tbody.querySelectorAll("tr")) {
          body.push(extractRow(tr));
        }
      }
    }

    // Process <tfoot> rows → append to body
    const tfoot = tableEl.querySelector("tfoot");
    if (tfoot) {
      for (const tr of tfoot.querySelectorAll("tr")) {
        body.push(extractRow(tr));
      }
    }

    // Fallback: no <thead>/<tbody>/<tfoot> — just raw <tr> children
    if (headers.length === 0 && body.length === 0) {
      const allRows = tableEl.querySelectorAll(":scope > tr");
      for (const tr of allRows) {
        body.push(extractRow(tr));
      }
    }

    // If still no headers: promote first body row to header
    if (headers.length === 0 && body.length > 0) {
      // Check if first row contains <th> — strong signal it's a header
      const firstTr = tableEl.querySelector("tr");
      const hasThCells = firstTr && firstTr.querySelector("th");
      if (hasThCells || body.length > 1) {
        headers.push(body.shift());
      }
    }

    return { headers, body };
  };

  /**
   * Convert parsed table data to a Markdown string.
   * @param {{ headers: string[][], body: string[][] }} data
   * @returns {string}
   */
  window.TG_toMarkdown = function (data) {
    const { headers, body } = data;
    const allRows = [...headers, ...body];
    if (allRows.length === 0) return "";

    // Determine the maximum column count
    const colCount = Math.max(...allRows.map(r => r.length));

    const lines = [];

    // Header row(s)
    if (headers.length > 0) {
      for (const row of headers) {
        lines.push(formatMdRow(row, colCount));
      }
      // Separator line after the last header row
      lines.push("|" + " --- |".repeat(colCount));
    } else {
      // No header — still need a separator after first row for valid MD
      lines.push(formatMdRow(allRows[0], colCount));
      lines.push("|" + " --- |".repeat(colCount));
    }

    // Body rows
    const bodyRows = headers.length > 0 ? body : allRows.slice(1);
    for (const row of bodyRows) {
      lines.push(formatMdRow(row, colCount));
    }

    return lines.join("\n");
  };

  /**
   * Convert parsed table data to a CSV string (RFC 4180 compliant).
   * @param {{ headers: string[][], body: string[][] }} data
   * @returns {string}
   */
  window.TG_toCsv = function (data) {
    const { headers, body } = data;
    const allRows = [...headers, ...body];

    return allRows.map(row =>
      row.map(cell => {
        // Escape double-quotes by doubling them
        const escaped = cell.replace(/"/g, '""');
        // Wrap in quotes if the cell contains comma, newline, or quotes
        if (/[",\n\r]/.test(cell)) {
          return `"${escaped}"`;
        }
        return escaped;
      }).join(",")
    ).join("\n");
  };

  // ── Internal helpers ────────────────────────────────────────────────

  /**
   * Extract cell text values from a <tr> element.
   * @param {HTMLTableRowElement} tr
   * @returns {string[]}
   */
  function extractRow(tr) {
    const cells = tr.querySelectorAll("td, th");
    return Array.from(cells).map(cell => cleanCellText(cell));
  }

  /**
   * Get clean text content from a table cell.
   * - Ignores hidden elements (display:none, visibility:hidden)
   * - Strips excessive whitespace
   * - Preserves meaningful line breaks as spaces
   *
   * @param {HTMLElement} cell
   * @returns {string}
   */
  function cleanCellText(cell) {
    // Clone to avoid mutating the page
    const clone = cell.cloneNode(true);

    // Remove hidden elements (use inline style — getComputedStyle won't work on detached clones)
    clone.querySelectorAll("[style]").forEach(el => {
      if (el.style.display === "none" || el.style.visibility === "hidden") {
        el.remove();
      }
    });

    // Remove <script> and <style> tags
    clone.querySelectorAll("script, style").forEach(el => el.remove());

    // Get text, collapse whitespace
    return (clone.textContent || "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * Format a single row as a Markdown table row, padding to colCount.
   * Escapes pipe characters inside cell values.
   * @param {string[]} row
   * @param {number} colCount
   * @returns {string}
   */
  function formatMdRow(row, colCount) {
    const padded = [];
    for (let i = 0; i < colCount; i++) {
      const val = (row[i] || "").replace(/\|/g, "\\|");
      padded.push(` ${val} `);
    }
    return "|" + padded.join("|") + "|";
  }
}

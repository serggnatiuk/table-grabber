// ── TableGrabber: Background Service Worker ──────────────────────────
// Creates context menu items and handles keyboard shortcuts.
// Delegates actual table parsing to content.js via chrome.scripting.

const MENU_ID_PARENT = "tablegrabber";
const MENU_ID_MD     = "tablegrabber-copy-md";
const MENU_ID_CSV    = "tablegrabber-copy-csv";

// ── Create context menu entries on install / update ──────────────────
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID_PARENT,
    title: "TableGrabber",
    contexts: ["all"]
  });

  chrome.contextMenus.create({
    id: MENU_ID_MD,
    parentId: MENU_ID_PARENT,
    title: "Copy Table as Markdown",
    contexts: ["all"]
  });

  chrome.contextMenus.create({
    id: MENU_ID_CSV,
    parentId: MENU_ID_PARENT,
    title: "Copy Table as CSV",
    contexts: ["all"]
  });
});

// ── Handle context menu clicks ──────────────────────────────────────
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab?.id) return;

  let format = null;
  if (info.menuItemId === MENU_ID_MD)  format = "markdown";
  if (info.menuItemId === MENU_ID_CSV) format = "csv";
  if (!format) return;

  injectAndExecute(tab.id, format);
});

// ── Handle keyboard shortcuts ───────────────────────────────────────
chrome.commands.onCommand.addListener((command, tab) => {
  if (!tab?.id) return;

  const formatMap = {
    "copy-as-markdown": "markdown",
    "copy-as-csv":      "csv"
  };

  const format = formatMap[command];
  if (!format) return;

  injectAndExecute(tab.id, format);
});

// ── Inject content scripts and send the copy command ────────────────
function injectAndExecute(tabId, format) {
  chrome.scripting.executeScript({
    target: { tabId },
    files: ["formatters.js", "toast.js", "content.js"]
  }).then(() => {
    chrome.tabs.sendMessage(tabId, { action: "COPY_TABLE", format });
  }).catch((err) => {
    console.error("[TableGrabber] Failed to inject scripts:", err);
  });
}

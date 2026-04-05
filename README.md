# TableGrabber

> **Copy HTML Tables to MD or CSV** — Chrome extension for analysts, marketers & students.

Right-click any HTML table on the web and copy it as clean **Markdown** or **CSV** — ready to paste into Notion, Obsidian, Slack, Google Sheets, or Excel.

## Features

- 📋 **Two formats** — Markdown (GitHub-flavored) and RFC 4180 CSV
- 🖱️ **Context menu** — right-click any table → "Copy Table as Markdown / CSV"
- ⌨️ **Keyboard shortcuts** — `Ctrl+Shift+M` (Markdown) / `Ctrl+Shift+,` (CSV)
- 🎯 **Smart detection** — finds the nearest `<table>` automatically, supports nested tables
- 🔒 **Privacy-first** — all processing happens locally, zero tracking
- 💾 **Fallback** — auto-downloads as file if clipboard is unavailable

## Demo

| Context Menu | Toast Notification |
|:---:|:---:|
| ![Context Menu](assets/01-context-menu.png) | ![Toast Notification](assets/02-toast.png) |

| Rendered Markdown | Raw Markdown | CSV Output |
|:---:|:---:|:---:|
| ![Rendered MD](assets/03-markdown-preview.png) | ![Raw MD](assets/04-markdown-raw.png) | ![CSV in Calc](assets/05-csv-excel.png) |

## Install (Developer Mode)

1. Clone or download this repository
2. Open Chrome → `chrome://extensions/`
3. Enable **Developer mode** (top-right toggle)
4. Click **Load unpacked**
5. Select the `src/` folder inside `table-grabber/`
6. Done! The extension icon appears in your toolbar

## Usage

1. Navigate to any web page with HTML tables
2. **Right-click** inside the table you want to copy
3. Choose **"Copy Table as Markdown"** or **"Copy Table as CSV"**
4. Paste into your target app (Notion, Sheets, etc.)

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+M` | Copy nearest table as Markdown |
| `Ctrl+Shift+,` | Copy nearest table as CSV |

Customize shortcuts at `chrome://extensions/shortcuts`.

## Testing

Open `test/test-page.html` in Chrome to verify all scenarios:

| # | Test case | What to check |
|---|-----------|---------------|
| 1 | Simple table with `<thead>` | Header + separator in MD |
| 2 | Table without `<thead>` | First row promoted to header |
| 3 | Table with `<tfoot>` | Footer rows at the bottom |
| 4 | Special characters | Escaped commas/quotes/pipes |
| 5 | Nested tables | Inner table copied, not outer |
| 6 | Single column | Valid MD/CSV output |
| 7 | Large table (100 rows) | Under 500ms, correct data |
| 8 | No-table zone | "Table not found" toast shown |

## Privacy

TableGrabber processes everything **locally in your browser**. It does not collect, store, or transmit any data. No analytics, no tracking, no cookies, no network requests. See full [Privacy Policy](https://github.com/serggnatiuk/table-grabber/blob/main/PRIVACY.md).

## Support

If you find TableGrabber useful, consider buying me a coffee ☕

<a href='https://ko-fi.com/H2H01X942M' target='_blank'><img height='36' style='border:0px;height:36px;' src='https://storage.ko-fi.com/cdn/kofi4.png?v=6' border='0' alt='Buy Me a Coffee at ko-fi.com' /></a>

## Contributing

Issues and PRs are welcome! Please open an issue before submitting large changes.

## License

Apache 2.0

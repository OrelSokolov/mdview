#!/usr/bin/env bun

import { marked } from "marked";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath as toPath } from "node:url";

// Проверка аргументов
const args = process.argv.slice(2);

if (args.length === 0) {
  console.error("Error: No file specified");
  console.error("");
  console.error("Usage: mdview <file>");
  console.error("Example: mdview README.md");
  process.exit(1);
}

const filePath = args[0];

if (!existsSync(filePath)) {
  console.error(`Error: File not found: ${filePath}`);
  process.exit(1);
}

let markdown: string;
try {
  markdown = readFileSync(filePath, "utf-8");
} catch (err: any) {
  console.error(`Error reading file: ${filePath}`);
  console.error(err.message);
  process.exit(1);
}

const htmlContent = marked.parse(markdown);

const highlightCssUrl = await import.meta.resolve("highlight.js/styles/github.css");
const highlightCss = readFileSync(toPath(highlightCssUrl), "utf-8");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Markdown Viewer</title>
  <style>${highlightCss}
*{box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.6;max-width:900px;margin:0 auto;padding:40px 20px;color:#333}
h1,h2,h3,h4,h5,h6{margin-top:1.5em;margin-bottom:.5em;font-weight:600}
h1{font-size:2em;border-bottom:1px solid #eaecef;padding-bottom:.3em}
h2{font-size:1.5em;border-bottom:1px solid #eaecef;padding-bottom:.3em}
h3{font-size:1.25em}
code{font-family:ui-monospace,SFMono-Regular,SF Mono,Menlo,Consolas,Liberation Mono,monospace;background:#f6f8fa;padding:.2em .4em;border-radius:6px;font-size:85%}
pre{background:#f6f8fa;padding:16px;border-radius:6px;overflow:auto}
pre code{background:none;padding:0}
blockquote{border-left:4px solid #d0d7de;padding-left:16px;color:#656d76;margin:0}
table{border-collapse:collapse;width:100%;margin:1em 0}
table th,table td{border:1px solid #d0d7de;padding:8px 12px}
table th{background:#f6f8fa}
a{color:#0969da;text-decoration:none}
a:hover{text-decoration:underline}
img{max-width:100%;height:auto}
hr{border:none;border-top:1px solid #d0d7de;margin:2em 0}
ul,ol{padding-left:2em}
li{margin:.25em 0}
</style>
</head>
<body>${htmlContent}</body>
</html>`;

// Импорт webview-nodejs статически (в конце файла, после проверки аргументов)
let Webview;
try {
  const module = await import("webview-nodejs");
  Webview = module.Webview;
} catch (err: any) {
  console.error("Error loading webview-nodejs:");
  console.error(err.message);
  console.error("");
  console.error("This usually means webview-nodejs package is missing.");
  console.error("When using compiled binary, ensure:");
  console.error("  1. Running from project directory with node_modules");
  console.error("  2. Or installed via .deb package: sudo dpkg -i mdview_1.0.0_amd64.deb");
  process.exit(1);
}

try {
  const webview = new Webview(false);
  webview.title(`mdview - ${filePath}`);
  webview.size(1000, 800);
  webview.html(html);

  webview.show();
} catch (err: any) {
  console.error("Error creating webview:");
  console.error(err.message);
  console.error("\nPossible issues:");
  console.error("  1. Native addon not built - run: bun run build-native");
  console.error("  2. Missing system dependencies:");
  console.error("     - Ubuntu/Debian: sudo apt-get install libwebkit2gtk-4.1-dev");
  console.error("     - Fedora: sudo dnf install webkit2gtk4.1-devel");
  console.error("     - Arch: sudo pacman -S webkit2gtk-4.1");
  console.error("");
  console.error("When using compiled binary:");
  console.error("  - Ensure native addon is accessible");
  console.error("  - Use .deb package for easy installation");
  process.exit(1);
}

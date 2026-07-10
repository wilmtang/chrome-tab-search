const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const repoRoot = path.resolve(__dirname, "..");
const outDir = path.join(repoRoot, "dist", "chrome");
const artifactsDir = path.join(repoRoot, "web-ext-artifacts");

const files = [
  "popup.html",
  "popup.css",
  "popup.js",
  "options.html",
  "options.js",
  "LICENSE"
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

files.forEach((file) => {
  fs.copyFileSync(path.join(repoRoot, file), path.join(outDir, file));
});
fs.cpSync(path.join(repoRoot, "icons"), path.join(outDir, "icons"), { recursive: true });
fs.copyFileSync(path.join(repoRoot, "manifest.chrome.json"), path.join(outDir, "manifest.json"));

const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, "manifest.chrome.json"), "utf8"));
fs.mkdirSync(artifactsDir, { recursive: true });
const zipPath = path.join(artifactsDir, `chrome_tab_search-${manifest.version}-chrome.zip`);
fs.rmSync(zipPath, { force: true });
execFileSync("zip", ["-r", zipPath, "."], { cwd: outDir, stdio: "ignore" });

console.log(`Unpacked Chrome build: ${path.relative(repoRoot, outDir)}`);
console.log(`Chrome Web Store zip:  ${path.relative(repoRoot, zipPath)}`);

#!/usr/bin/env bun
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { platform } from "node:os";

const CMAKE_PATH = join(import.meta.dir, "node_modules/libwebview-nodejs/CMakeLists.txt");

if (platform() !== "linux") {
  console.log("Skipping native build on", platform());
  process.exit(0);
}

console.log("Detecting webkit2gtk version...");

let webkitVersion = null;
const result = spawnSync("pkg-config", ["--exists", "webkit2gtk-4.1"]);

if (result.status === 0) {
  webkitVersion = "4.1";
} else {
  const result2 = spawnSync("pkg-config", ["--exists", "webkit2gtk-4.0"]);
  if (result2.status === 0) {
    webkitVersion = "4.0";
  }
}

if (!webkitVersion) {
  console.error("Error: Neither webkit2gtk-4.1 nor webkit2gtk-4.0 found");
  console.error("Please install webkit2gtk development package");
  process.exit(1);
}

console.log("Using webkit2gtk-" + webkitVersion);

let cmakeContent = readFileSync(CMAKE_PATH, "utf-8");
cmakeContent = cmakeContent.replace(/webkit2gtk-[0-9]\.[0-9]/g, `webkit2gtk-${webkitVersion}`);
writeFileSync(CMAKE_PATH, cmakeContent);

console.log("Building native addon...");
const buildPath = join(import.meta.dir, "node_modules/libwebview-nodejs");

const buildResult = spawnSync("cmake-js", ["build"], {
  cwd: buildPath,
  stdio: "inherit"
});

if (buildResult.status !== 0) {
  process.exit(buildResult.status ?? 1);
}

console.log("Build complete!");

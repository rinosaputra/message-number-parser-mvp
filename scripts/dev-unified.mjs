#!/usr/bin/env node
/**
 * Unified local development orchestrator.
 *
 * Modes:
 *   node scripts/dev-unified.mjs          auto: emulators if present, else web-only
 *   node scripts/dev-unified.mjs web      web-only (Vite dev server, no emulators)
 *   node scripts/dev-unified.mjs emulators emulators + Vite dev server
 *   node scripts/dev-unified.mjs seeded    emulators with seed import/export + Vite
 *
 * Behavior:
 *   - For emulators/seeded, also copies .env.emulator -> .env.local if .env.local is missing
 *     (preserves an existing .env.local).
 *   - Uses `concurrently` to start processes in the background and forward SIGINT.
 *   - Cleans up child processes on exit.
 *   - Never invents .env values; user must maintain .env.emulator and .env.production manually.
 */

import { spawn } from "node:child_process";
import { existsSync, copyFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");

const rawModeArg = (process.argv[2] || "auto").toLowerCase();
const modeArg = rawModeArg.startsWith("--") ? rawModeArg.slice(2) : rawModeArg;

/**
 * Auto mode:
 *   - prefer emulators if .env.emulator or .env.local is present
 *   - otherwise web-only
 */
function resolveAutoMode() {
  const hasEmulatorEnv =
    existsSync(resolve(repoRoot, ".env.emulator")) ||
    existsSync(resolve(repoRoot, ".env.emulator.example"));
  return hasEmulatorEnv ? "emulators" : "web";
}

const mode = modeArg === "auto" ? resolveAutoMode() : modeArg;

if (!["web", "emulators", "seeded"].includes(mode)) {
  console.error(`[dev-unified] Unknown mode "${modeArg}". Use: web | emulators | seeded | auto`);
  process.exit(1);
}

/**
 * Ensure .env.local is populated from .env.emulator when running with emulators.
 * Never overwrites an existing .env.local.
 */
function ensureEnvLocal() {
  const envLocalPath = resolve(repoRoot, ".env.local");
  const envEmulatorPath = resolve(repoRoot, ".env.emulator");

  if (existsSync(envLocalPath)) {
    return;
  }

  if (!existsSync(envEmulatorPath)) {
    console.warn(
      "[dev-unified] No .env.local found and no .env.emulator to copy from. " +
        "Falling back to .env values from process.env or the Vite default (undefined).",
    );
    return;
  }

  copyFileSync(envEmulatorPath, envLocalPath);
  console.log("[dev-unified] Copied .env.emulator -> .env.local");
}

/**
 * Returns the list of npm script names to run concurrently for the given mode.
 */
function commandsForMode(selectedMode) {
  switch (selectedMode) {
    case "web":
      return ["npm:dev:web"];
    case "emulators":
      return ["npm:firebase:emulators", "npm:dev:web"];
    case "seeded":
      return ["npm:firebase:emulators:seeded", "npm:dev:web"];
    default:
      return ["npm:dev:web"];
  }
}

if (mode !== "web") {
  ensureEnvLocal();
}

const commands = commandsForMode(mode);

console.log(`[dev-unified] Mode: ${mode}`);
console.log(`[dev-unified] Starting: ${commands.join(", ")}`);

/**
 * Use `concurrently` to fan out and prefix logs.
 *
 * Cross-platform note: in `node_modules/.bin/`, npm creates POSIX shell
 * shims even on Windows. Spawning those shims directly via
 * `child_process.spawn` throws ENOENT on Windows. The simplest reliable
 * approach is to invoke concurrently's own JS entry point via `node` —
 * that sidesteps the platform shell-shim dance entirely.
 */
const concurrentlyEntry = resolve(
  repoRoot,
  "node_modules",
  "concurrently",
  "dist",
  "bin",
  "index.js",
);
if (!existsSync(concurrentlyEntry)) {
  console.error(
    "[dev-unified] concurrently entry was not found at " +
      concurrentlyEntry +
      ". Run `npm install` first.",
  );
  process.exit(1);
}

const concurrentlyArgs = [
  "--kill-others-on-fail",
  "--prefix-colors",
  "auto",
  "--names",
  mode === "web" ? "vite" : "emulators,vite",
  "--",
  ...commands.map((name) => name.replace(/^npm:/, "npm run ")),
];

const child = spawn(process.execPath, [concurrentlyEntry, ...concurrentlyArgs], {
  cwd: repoRoot,
  stdio: "inherit",
  env: process.env,
});

const shutdown = (signal) => {
  if (!child.killed) {
    child.kill(signal);
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

child.on("exit", (code) => {
  process.exit(code ?? 0);
});

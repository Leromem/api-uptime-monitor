import { spawn } from "node:child_process";
import path from "node:path";

const cwd = process.cwd();
const nextBin = path.join(cwd, "node_modules", "next", "dist", "bin", "next");
const wasmDir = path.join(cwd, "node_modules", "@next", "swc-wasm-nodejs");

const child = spawn(process.execPath, [nextBin, ...process.argv.slice(2)], {
  cwd,
  stdio: "inherit",
  env: {
    ...process.env,
    LOCALAPPDATA: process.env.LOCALAPPDATA || path.join(cwd, ".next-localappdata"),
    NEXT_TEST_WASM_DIR: process.env.NEXT_TEST_WASM_DIR || wasmDir
  }
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});

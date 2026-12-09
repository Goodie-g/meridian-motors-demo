import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextCli = path.join(root, "node_modules", "next", "dist", "bin", "next");
const args = [
  nextCli,
  "dev",
  "--hostname",
  "127.0.0.1",
  ...process.argv.slice(2),
];

const server = spawn(process.execPath, args, {
  cwd: root,
  stdio: "inherit",
  env: {
    ...process.env,
    NEXT_PUBLIC_DEMO_MODE: "true",
  },
});

server.on("exit", (code) => process.exit(code ?? 0));

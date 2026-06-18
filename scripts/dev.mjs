import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function run(name, cwd) {
  const child = spawn("npm run dev", [], {
    cwd,
    stdio: "inherit",
    shell: true,
    windowsHide: true,
  });
  child.on("error", (err) => {
    console.error(`[${name}] error:`, err.message);
  });
  child.on("exit", (code) => {
    console.log(`[${name}] exited with code ${code}`);
  });
}

run("server", path.join(root, "server"));
run("client", path.join(root, "client"));
run("project", path.join(root, "project"));

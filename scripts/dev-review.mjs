import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "vite";

const server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
try {
  await server.listen();
  const [url] = server.resolvedUrls.local;
  for (const [script, ...args] of [
    ["scripts/quickstart-check.mjs", url],
    ["scripts/solids-browser.mjs", url, "/tmp/stoicheia-solids-dev"],
  ]) {
    const child = spawn(process.execPath, [script, ...args], {
      stdio: "inherit",
      env: { ...process.env, SOLIDS_DEVELOPMENT: "1" },
    });
    const [code, signal] = await once(child, "close");
    if (code !== 0) throw new Error(`${script} exited with ${signal ?? code}`);
  }
} finally {
  await server.close();
}

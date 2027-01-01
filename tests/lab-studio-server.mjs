// Kurzlebiger privater Testbereich. Keine Verbindung zum Webhosting oder zu Live-Diensten.
import { spawn, spawnSync } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:net";
import { once } from "node:events";
import { setTimeout as pause } from "node:timers/promises";

export const mitPHP = spawnSync("php", ["-r", "exit(PHP_VERSION_ID >= 80100 ? 0 : 1);"]).status === 0;
export async function pruefeServer(test) {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const adresse = "127.0.0.1:" + server.address().port;
  const origin = "http://" + adresse;
  await new Promise((ok) => server.close(ok));
  const dir = await mkdtemp(join(tmpdir(), "lab-studio-"));
  let php;
  try {
    const hash = spawnSync("php", ["-r", "echo password_hash('lokaler-test', PASSWORD_DEFAULT);"], {
      encoding: "utf8",
    }).stdout;
    await writeFile(join(dir, "stimme.json"), JSON.stringify({ passwort_hash: hash }));
    php = spawn("php", ["-S", adresse, "-t", "."], {
      cwd: new URL("../", import.meta.url),
      env: { ...process.env, ORNAMENT_GEHEIM: dir, ORNAMENT_HERKUNFT: origin },
      stdio: "ignore",
    });
    const zugang = origin + "/privat/zugang.php";
    for (let i = 0; i < 100; i++) {
      if (await fetch(zugang).catch(() => false)) break;
      await pause(50);
    }
    const login = async () => {
      const r = await fetch(zugang, {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: JSON.stringify({ aktion: "anmelden", passwort: "lokaler-test" }),
      });
      if (!r.ok) throw new Error("Testanmeldung fehlgeschlagen");
      return r.headers.get("set-cookie").split(";")[0];
    };
    await test({ origin, dir, login });
  } finally {
    if (php?.exitCode === null) {
      const ende = once(php, "exit");
      php.kill();
      await ende;
    }
    await rm(dir, { recursive: true, force: true });
  }
}

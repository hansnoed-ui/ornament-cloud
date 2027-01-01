// Lokaler Durchlauf ohne Hostpoint, Zugangsdaten und externe Medien.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { startServer } from "../tools/serve-orma.mjs";
import { packe } from "../alpha/lab/kern/archiv.js";
import { neuesProjekt } from "../alpha/lab/kern/projekt.js";

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const server = await startServer(0);
try {
  const basis = "http://127.0.0.1:" + server.address().port;
  const page = await browser.newPage({ acceptDownloads: true });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(e.message));
  page.on("request", (r) => {
    if (r.url().startsWith("http") && new URL(r.url()).origin !== basis) fehler.push(r.url());
  });
  page.setDefaultTimeout(7000);
  const klick = (name) => page.getByRole("button", { name, exact: true }).click();
  const feld = (name) => page.getByLabel(name, { exact: true });
  for (const [width, height] of [
    [1440, 920],
    [390, 820],
    [360, 640],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(basis + "/alpha/lab/studio/");
    await page.locator("article").first().waitFor();
    assert.equal(await page.locator("article").count(), 6);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await feld("Projekt filtern").selectOption("REA");
  await feld("Status filtern").selectOption("In Arbeit");
  assert.equal(await page.locator("article").count(), 2);
  await klick("Filter zurücksetzen");
  await klick("Neuer Eintrag");
  await feld("Titel *").fill("Studie");
  await page.getByRole("combobox", { name: "Projekt *", exact: true }).fill("Browserprobe");
  const buffer = Buffer.from(packe(neuesProjekt({ titel: "Probe" }), new Map()));
  await page.locator('input[type="file"]').setInputFiles({ name: "probe.ornalab.zip", mimeType: "application/zip", buffer });
  await page.getByText("probe.ornalab.zip").first().waitFor();
  await klick("Speichern");
  await klick("Variante");
  await feld("Variantenname *").fill("Zweiter Versuch");
  await klick("Variante speichern");
  await klick("Vergleichen");
  await klick("Entscheidung festhalten");
  await feld("Entscheidung").selectOption("A");
  await feld("Begründung und nächste Schritte *").fill("Die Bewegung bleibt lesbar.");
  await page.locator("[name=zeigen]").check();
  await klick("Speichern");
  await page.getByText("Die Bewegung bleibt lesbar.").waitFor();
  await page.reload();
  await klick("Studie");
  assert.equal(await feld("Aktive Variante").locator("option:checked").innerText(), "Zweiter Versuch");
  await page.getByText("Die Bewegung bleibt lesbar.").waitFor();
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "probe.ornalab.zip" }).click();
  assert.deepEqual(await readFile(await (await download).path()), buffer);
  await klick("Schliessen");
  await klick("Listenansicht");
  await klick("Aktionen für Studie");
  await klick("Eintrag löschen");
  await page.getByRole("dialog").getByRole("button", { name: "Eintrag löschen" }).click();
  await page.getByRole("button", { name: "Studie", exact: true }).waitFor({ state: "detached" });
  assert.deepEqual(fehler, []);
  console.log("Studio: 3 Breiten, Filter, Varianten, Entscheidung, Archiv und Löschen geprüft.");
} finally {
  await browser.close();
  server.close();
}

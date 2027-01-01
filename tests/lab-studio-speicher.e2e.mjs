import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mitPHP, pruefeServer } from "./lab-studio-server.mjs";

test("Studio – Werkstatt, private Ablage und unabhängiges zweites Gerät", { skip: !mitPHP }, () =>
  pruefeServer(async ({ origin, login }) => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    const fehler = [];
    try {
      async function geraet() {
        const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
        ctx.setDefaultTimeout(12000);
        await ctx.route("**/*", (r) => {
          const url = new URL(r.request().url());
          if (url.origin !== origin || (url.pathname.includes("jev") && url.pathname.endsWith(".php"))) return r.abort();
          return r.continue();
        });
        ctx.on("page", (p) => {
          p.on("pageerror", (e) => fehler.push(e.message));
          p.on("dialog", async (d) => {
            fehler.push(d.message());
            await d.dismiss();
          });
        });
        const [name, value] = (await login()).split("=");
        await ctx.addCookies([{ name, value, url: origin }]);
        const p = await ctx.newPage();
        await p.goto(origin + "/alpha/lab/studio/");
        return p;
      }
      const p = await geraet();
      const taste = (seite, name) => seite.getByRole("button", { name, exact: true });
      const klick = (name) => taste(p, name).click();
      const werkstatt = async () => {
        const offen = p.waitForEvent("popup");
        await klick("In Werkstatt öffnen");
        const w = await offen;
        await taste(w, "Als Variante ins Studio").waitFor();
        return w;
      };
      try {
        await klick("Partikeldrift");
        const w = await werkstatt();
        assert.equal(await w.locator("#titel").inputValue(), "Partikeldrift");
        await w.locator("#titel").fill("Bild aus der Werkstatt");
        await taste(w, "Als Variante ins Studio").click();
        await p.bringToFront();
        await p.getByLabel("Variantenname *").fill("Werkstattprobe");
        await klick("Variante speichern");
        await p.getByRole("link", { name: /ornalab\.zip/ }).waitFor();
        await klick("Auf Hostpoint kopieren");
        await klick("Auf Hostpoint kopieren");
        await p.locator("dialog").getByRole("heading", { name: "Partikeldrift · Kopie", exact: true }).waitFor();
        const q = await geraet();
        await taste(q, "Hostpoint").click();
        await taste(q, "Partikeldrift · Kopie").click();
        await q.getByLabel("Aktive Variante").selectOption({ label: "Werkstattprobe" });
        await q.locator(".detail img").evaluate((img) => img.decode());
        const tab = q.waitForEvent("popup");
        await taste(q, "In Werkstatt öffnen").click();
        const erneut = await tab;
        await taste(erneut, "Als Variante ins Studio").waitFor();
        assert.equal(await erneut.locator("#titel").inputValue(), "Bild aus der Werkstatt");
        await q.bringToFront();
        await taste(q, "Auf Gerät kopieren").click();
        await taste(q, "Auf Gerät kopieren").click();
        await q.locator("dialog").getByRole("heading", { name: "Partikeldrift · Kopie · Kopie", exact: true }).waitFor();
        await q.getByLabel("Aktive Variante").selectOption({ label: "Werkstattprobe" });
        assert.match(await q.getByRole("link", { name: /ornalab\.zip/ }).getAttribute("href"), /^blob:/);
        assert.deepEqual(fehler, []);
      } catch (err) {
        for (const ctx of browser.contexts())
          for (const page of ctx.pages()) console.error(page.url(), (await page.locator("body").innerText()).slice(-550));
        console.error(fehler);
        throw err;
      }
    } finally {
      await browser.close();
    }
  }),
);

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mitPHP, pruefeServer } from "./lab-studio-server.mjs";
import { studies } from "../alpha/lab/studio/studien.js";

test("LAB Studio – privater Speicher, Upload, Medienbereiche, Konflikte und Löschen", { skip: !mitPHP }, () =>
  pruefeServer(async ({ origin, dir, login }) => {
    const url = origin + "/privat/lab-studio.php";
    const karte = url + "?karte=studie-1";
    const cookie = await login();
    const lesen = (pfad, extra = {}) => fetch(pfad, { headers: { cookie, ...extra } });
    const schreiben = (daten, extra = {}) =>
      fetch(karte, {
        method: "POST",
        headers: { cookie, origin, "content-type": "application/json", ...extra },
        body: JSON.stringify(daten),
      });
    const laden = (teil, inhalt, datei = "") =>
      fetch(karte + "&teil=" + teil + "&datei=" + datei, {
        method: "POST",
        headers: { cookie, origin, "content-type": "application/octet-stream" },
        body: inhalt,
      });
    assert.equal((await fetch(url)).status, 401);
    assert.equal((await schreiben({ rev: 0, loeschen: true }, { origin: "https://example.org" })).status, 403);
    assert.equal((await lesen(url + "?karte=..")).status, 400);
    assert.deepEqual(await (await lesen(url)).json(), { karten: [] });
    const { datei } = await (await laden(0, "ab")).json();
    assert.match(datei, /^[a-f0-9]{32}$/);
    assert.equal((await laden(3, "c", datei)).status, 409);
    assert.equal((await laden(2, "c0", datei)).status, 200);
    const dateiUrl = karte + "&datei=" + datei;
    assert.equal((await lesen(dateiUrl)).status, 404);
    const e = structuredClone(studies[0]);
    const a = { name: "probe.wav", kind: "audio", mime: "text/html", size: 4, blob: datei };
    e.variants[0].assets.push(a);
    assert.equal((await schreiben({ rev: 0, eintrag: e })).status, 415);
    a.mime = "audio/wav";
    const unvollstaendig = structuredClone(e);
    unvollstaendig.variants[0].assets.push({ ...a, blob: "0".repeat(32) });
    assert.equal((await schreiben({ rev: 0, eintrag: unvollstaendig })).status, 409);
    assert.equal((await lesen(dateiUrl)).status, 404);
    const res = await schreiben({ rev: 0, eintrag: e });
    assert.equal(res.status, 200, await res.clone().text());
    assert.equal((await res.json()).rev, 1);
    assert.equal((await fetch(dateiUrl)).status, 401);
    assert.equal((await lesen(dateiUrl)).headers.get("cache-control"), "no-store");
    assert.equal(await (await lesen(dateiUrl)).text(), "abc0");
    const range = await lesen(dateiUrl, { Range: "bytes=1-2" });
    assert.equal(range.status, 206);
    assert.equal(range.headers.get("content-range"), "bytes 1-2/4");
    assert.equal(await range.text(), "bc");
    assert.equal(await (await lesen(dateiUrl, { Range: "bytes=-1" })).text(), "0");
    assert.equal((await lesen(dateiUrl, { Range: "bytes=5-" })).status, 416);
    const parallel = await Promise.all(["A", "B"].map((title) => schreiben({ rev: 1, eintrag: { ...e, title } })));
    assert.deepEqual(parallel.map((r) => r.status).sort(), [200, 409]);
    assert.equal((await (await lesen(url, { cookie: await login() })).json()).karten[0].rev, 2);
    assert.equal((await schreiben({ rev: 1, loeschen: true })).status, 409);
    assert.equal((await schreiben({ rev: 2, loeschen: true })).status, 200);
    assert.equal((await lesen(dateiUrl)).status, 404);
    assert.equal(existsSync(dir + "/lab-studio/studie-1/" + datei + ".bin"), false);
    assert.equal((await schreiben({ rev: 0, eintrag: e })).status, 409);
    assert.equal((await (await lesen(url)).json()).karten[0].deleted, true);
  }),
);

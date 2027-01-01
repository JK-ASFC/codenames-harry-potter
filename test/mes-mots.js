// Ajouter, modifier, retirer, partager des mots. node test/mes-mots.js [dossier des captures]
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), assert = require("assert");
const types = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", woff2: "font/woff2" };
const srv = http.createServer((q, r) => fs.readFile(path.join(__dirname, "..", q.url.split("?")[0]), (e, d) => { r.writeHead(e ? 404 : 200, { "Content-Type": types[q.url.split("?")[0].split(".").pop()] || "text/plain" }); r.end(d); }));
(async () => {
  await new Promise((ok) => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}/`, nav = await chromium.launch(), fautes = [];
  try {
    const page = async (ctx) => { const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.on("pageerror", (e) => fautes.push(String(e))); p.on("console", (m) => m.type() === "error" && fautes.push(m.text())); return p; };
    const ctx = await nav.newContext({ locale: "fr-FR", viewport: { width: 390, height: 800 } }), p = await page(ctx), nb = () => p.evaluate(() => CN_MOTS.length);
    const plateau = await page(ctx); await plateau.goto(base + "table.html");
    await p.goto(base + "mots.html"); const n = await nb();
    await p.fill("#nouveaux", "Boutefeu\nharry, Norvège à dos\nUn mot vraiment beaucoup trop long\nAnticonstitutionnelle"); await p.click("#f-ajout button");
    assert.equal(await nb(), n + 3); assert.match(await p.textContent("#erreur"), /harry.*déjà.*trop long.*24/);
    const fiche = async (m) => p.locator(".mots button").getByText(m, { exact: true }).click();
    await fiche("Hermione"); await p.fill("#mot", "Ron"); await p.click("#f-mot button:not([type])"); assert.match(await p.textContent("#err-mot"), /déjà/);
    await p.fill("#mot", "Miss Granger"); await p.click("#f-mot button:not([type])"); await p.locator(".change", { hasText: "Miss Granger" }).waitFor();
    await fiche("Dobby"); await p.click("#retirer"); await p.locator(".parti", { hasText: "Dobby" }).waitFor(); assert.equal(await nb(), n + 2);
    await fiche("Boutefeu"); await p.fill("#mot", "Suédois"); await p.check("#fan"); await p.click("#f-mot button:not([type])");
    await p.reload(); const l = await p.evaluate(() => CN_MOTS.map((m) => m.mot));
    assert.ok(l.includes("Suédois") && l.includes("Miss Granger") && !l.includes("Dobby") && !l.includes("Hermione") && !l.includes("Boutefeu"));
    assert.ok(await plateau.evaluate(() => CN_MOTS.some((m) => m.mot === "Miss Granger"))); // onglet déjà ouvert
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (process.argv[2]) await p.screenshot({ path: path.join(process.argv[2], "mes-mots-tel.png") });
    const [f] = await Promise.all([p.waitForEvent("download"), p.click("#exporter")]), fichier = await f.path();
    const q = await page(await nav.newContext({ locale: "fr-FR", viewport: { width: 1280, height: 850 } })); await q.goto(base + "mots.html");
    await q.setInputFiles("#fichier", { name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") }); await q.waitForSelector("#erreur:not([hidden])");
    await q.setInputFiles("#fichier", { name: "mes-mots.json", mimeType: "application/json", buffer: fs.readFileSync(fichier) }); await q.locator(".change").waitFor();
    assert.deepEqual(await q.evaluate(() => CN_MOTS.map((m) => m.mot)), l);
    if (process.argv[2]) await q.screenshot({ path: path.join(process.argv[2], "mes-mots-pc.png") });
    // tirage et impression
    assert.ok(await plateau.evaluate(() => { const t = new Set(); for (let i = 0; i < 16; i++) CN_UI.tirer(false).forEach((m) => t.add(m)); return t.has("Miss Granger") && t.has("Norvège à dos") && !t.has("Dobby") && !t.has("Suédois"); }));
    await p.goto(base + "imprimer.html"); const im = await p.locator(".pm .bas").allTextContents(); assert.ok(im.includes("Suédois") && !im.includes("Dobby"));
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll(".pm .bas")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent)), []);
    await p.goto(base + "mots.html"); await p.click(".parti"); await p.getByRole("button", { name: "Revenir à la liste d'origine" }).click(); await p.getByRole("button", { name: "Oui", exact: true }).click(); assert.equal(await nb(), n);
    assert.match(await p.evaluate(() => { const m = {}; CN_UI.base().forEach((b, i) => { if (i > 5) m[b.mot] = null; }); return CN_UI.enregistrer({ modifs: m }); }), /25 mots/);
    // liste anglaise à part, et fichier qui retient sa langue
    await p.locator("#langue-mots").getByRole("button", { name: "English" }).click(); await p.fill("#nouveaux", "Cauldron Cake"); await p.click("#f-ajout button"); assert.equal(await nb(), n + 1);
    const [g] = await Promise.all([p.waitForEvent("download"), p.click("#exporter")]); await p.locator("#langue-mots").getByRole("button", { name: "Français" }).click(); assert.equal(await nb(), n);
    await p.setInputFiles("#fichier", { name: "m.json", mimeType: "application/json", buffer: fs.readFileSync(await g.path()) }); await p.locator(".mots button", { hasText: "Cauldron Cake" }).waitFor();
    assert.equal(await p.evaluate(() => CN_UI.langueMots()), "en");
    assert.deepEqual(fautes, []); console.log("Mes mots : tout est bon.");
  } catch (e) { console.error(e, fautes); process.exitCode = 1; } finally { await nav.close(); srv.close(); }
})();

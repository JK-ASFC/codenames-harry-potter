// Partie complète entre un PC et quatre téléphones, avec un relais simulé. node test/partie.js [dossier des captures]
// REEL=1 : passe par le vrai relais (rien n'y est enregistré).
const { chromium, devices } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), assert = require("assert");
const racine = path.join(__dirname, ".."), shots = process.argv[2];
const types = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", woff2: "font/woff2" };
const srv = http.createServer((q, r) => { const f = path.join(racine, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html")); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { "Content-Type": types[f.split(".").pop()] || "text/plain" }); r.end(d); }); });
const ecoutes = new Set(), trafic = [];
function relais(ws) { // imite Supabase Realtime : arrivée, présence et diffusion
  const c = { ws, topics: {} }; ecoutes.add(c);
  const a = (x, topic, event, payload, ref) => x.ws.send(JSON.stringify({ topic, event, payload, ref }));
  const present = (topic) => { const l = {}; ecoutes.forEach((x) => { const k = x.topics[topic]; if (k) (l[k] = l[k] || { metas: [] }).metas.push({ phx_ref: "1" }); }); ecoutes.forEach((x) => x.topics[topic] && a(x, topic, "presence_state", l)); };
  ws.onMessage((t) => { const m = JSON.parse(t);
    if (m.event === "phx_join") { c.topics[m.topic] = m.payload.config.presence.key; a(c, m.topic, "phx_reply", { status: "ok" }, m.ref); }
    else if (m.event === "presence") present(m.topic);
    else if (m.event === "broadcast") { trafic.push(t); ecoutes.forEach((x) => x !== c && x.topics[m.topic] && a(x, m.topic, "broadcast", m.payload)); } });
  ws.onClose(() => { ecoutes.delete(c); Object.keys(c.topics).forEach(present); });
}
(async () => {
  await new Promise((ok) => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}/`;
  const nav = await chromium.launch(process.env.REEL && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: "localhost" } } : {}), fautes = [];
  const ouvrir = async (o, url) => { const ctx = await nav.newContext(o); if (!process.env.REEL) await ctx.routeWebSocket(/realtime/, relais); const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => fautes.push(String(e))); p.on("console", (m) => m.type() === "error" && fautes.push(m.text())); await p.goto(url); return p; };
  const photo = (p, n) => shots && p.screenshot({ path: path.join(shots, n + ".png") });
  try {
    const pc = await ouvrir({ viewport: { width: 1440, height: 900 } }, base + "enligne.html");
    await pc.click("#creer-ecran"); await pc.waitForSelector("#salon:not([hidden])");
    const lien = pc.url().replace("&ecran=1", ""), T = {};
    for (const [n, q, r] of [["Ana", "rouge", "indices"], ["Bob", "rouge", "devine"], ["Cléo", "bleue", "indices"], ["Dan", "bleue", "devine"]]) {
      const p = T[n] = await ouvrir({ ...devices["iPhone 13"], defaultBrowserType: undefined }, lien);
      await p.fill("#nom2", n); await p.click("#f-rejoindre button:not([type])");
      await p.locator(".place." + (q === "rouge" ? "r" : "b")).getByRole("button", { name: r }).click();
      await p.locator(".place li", { hasText: n }).waitFor();
    }
    await pc.waitForFunction(() => !document.querySelector("#lancer").disabled);
    await photo(pc, "salon-pc"); await photo(T.Ana, "salon-tel");
    await pc.click("#lancer"); await T.Ana.waitForSelector(".carte");
    const rouge = await pc.locator(".eq.r.actif").count(), [G, D, G2, D2] = rouge ? [T.Ana, T.Bob, T.Cléo, T.Dan] : [T.Cléo, T.Dan, T.Ana, T.Bob], q = rouge ? "r" : "b", o = rouge ? "b" : "r";
    await G.waitForSelector(".carte.secret"); assert.equal(await G.locator(".carte.secret").count(), 25);
    for (const p of [pc, D, D2]) assert.equal(await p.locator(".carte.secret").count(), 0);
    // le Chercheur n'a reçu les couleurs nulle part, et le relais ne voit que des messages chiffrés
    assert.ok(!trafic.some((t) => /\\?"cle\\?"/.test(t)));
    const mots = (p, c) => p.locator(`.carte.secret.c${c} .mot`).allTextContents();
    await photo(G, "gardien-avant");
    const indice = async (p, t, n) => { await p.fill("#mot-indice", t); await p.locator("#nombres button", { hasText: new RegExp(`^${n}$`) }).click(); await p.click("#f-indice > button"); };
    const toucher = async (p, m) => { await p.locator(".carte:not(.vue)", { has: p.getByText(m, { exact: true }) }).click(); await p.getByRole("button", { name: "Retourner la carte" }).click(); };
    await indice(G, (await mots(G, q))[0].split(" ")[0], 1); await G.waitForSelector("#erreur:not([hidden])"); // mot visible refusé
    await indice(G, "Zébulon", 2); await D.getByText("Zébulon").first().waitFor();
    await photo(G, "gardien-tel");
    await D.locator(".carte").nth(12).click(); await pc.locator(".carte .qui").waitFor(); await photo(D, "chercheur-tel"); await D.locator(".carte").nth(12).click();
    await toucher(D, (await mots(G, q))[0]); await pc.locator(".carte.vue").waitFor();
    await toucher(D, (await mots(G, "n"))[0]); await G2.waitForSelector("#f-indice:not([hidden])");
    // le PC se recharge en pleine partie, un téléphone aussi
    await pc.reload(); await pc.waitForFunction(() => document.querySelectorAll(".carte.vue").length === 2);
    await D.reload(); await D.waitForFunction(() => document.querySelectorAll(".carte.vue").length === 2);
    await indice(G2, "Abracadabra", 1); await G.getByRole("button", { name: "Refuser cet indice" }).click(); await G.getByRole("button", { name: "Oui" }).click();
    await G.getByText("indice adverse est refusé").waitFor();
    await indice(G, "Zigzag", "∞"); await D.getByText("Zigzag").first().waitFor();
    await pc.waitForTimeout(700); await photo(pc, "jeu-pc");
    for (const m of await mots(G, q)) await toucher(D, m);
    await D2.waitForSelector("#fin:not([hidden])"); await pc.waitForTimeout(600); await photo(pc, "fin-pc");
    assert.equal(await D2.locator(".carte.cx").count(), 1);
    await pc.getByRole("button", { name: "Rejouer" }).click(); await G2.waitForSelector("#f-indice:not([hidden])"); // l'autre équipe commence
    assert.equal(await D2.locator(".carte.secret").count(), 0);
    for (const p of [pc, T.Ana]) assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "déborde");
    if (shots) for (const [n, vp] of [["index", 1440], ["index", 390], ["table", 1440], ["regles", 390], ["cle", 390], ["imprimer", 1440]]) {
      const p = await ouvrir({ viewport: { width: vp, height: vp > 500 ? 900 : 800 } }, base + n + ".html"); if (n === "cle") { await p.fill("#num", "42"); await p.click("#f button:not([type])"); }
      await p.waitForTimeout(200); await photo(p, `${n}-${vp}`);
      if (n !== "imprimer") assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + " déborde");
      else { const s = await p.evaluate(() => [...document.querySelectorAll(".pm .bas")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent)); assert.deepEqual(s, []); await p.pdf({ path: path.join(shots, "cartes.pdf"), preferCSSPageSize: true, printBackground: true }); }
    }
    assert.deepEqual(fautes, []);
    console.log("Partie complète : tout est bon.");
  } catch (e) { console.error(e, fautes); process.exitCode = 1; } finally { await nav.close(); srv.close(); }
})();

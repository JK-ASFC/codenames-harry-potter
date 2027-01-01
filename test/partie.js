// Partie complète entre un PC et quatre téléphones, avec un relais simulé. node test/partie.js [dossier des captures]
// REEL=1 : passe par le vrai relais (rien n'y est enregistré).
const { devices } = require("playwright"), path = require("path"), assert = require("assert"), shots = process.argv[2];
(async () => {
  const { base, ouvrir, fautes, trafic, fin } = await require("./outils.js").demarrer();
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
    await indice(G2, "Abracadabra", 1); await G.getByRole("button", { name: "Refuser cet indice" }).click(); await G.getByRole("button", { name: "Oui", exact: true }).click();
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
  } catch (e) { console.error(e, fautes); process.exitCode = 1; } finally { await fin(); }
})();

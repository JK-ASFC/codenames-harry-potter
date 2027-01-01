// Site et partie en anglais, avec un téléphone français dans la même partie. node test/anglais.js [dossier des captures]
const { devices } = require("playwright"), path = require("path"), assert = require("assert"), shots = process.argv[2];
(async () => {
  const { base, ouvrir, fautes, fin } = await require("./outils.js").demarrer();
  const photo = (p, n) => shots && p.screenshot({ path: path.join(shots, n + ".png") }), en = { locale: "en-GB" };
  const complet = async (p) => { assert.deepEqual(await p.evaluate(() => [...CN_T.manquants]), []); // rien d'oublié, et plus de mot français à l'écran
    const reste = (await p.locator("body").innerText()).split("\n").filter((l) => /\b(les?|des|une?|avec|pour|dans|ton|tes|est|carte|partie|équipe|mots?)\b/i.test(l) && !/^(Français|Petrificus.*)$/.test(l)); assert.deepEqual(reste, []); };
  try {
    await Promise.all(["index", "table", "cle", "imprimer", "regles", "mots"].map(async (n) => { const p = await ouvrir({ ...en, viewport: { width: 390, height: 800 } }, base + n + ".html"); if (n === "cle") { await p.click("#hasard"); } await complet(p); assert.match(await p.title(), /Wizard Words/); if (n !== "imprimer") assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n); if (n === "index" || n === "regles") await photo(p, "en-" + n); }));
    const pc = await ouvrir({ ...en, viewport: { width: 1440, height: 900 } }, base + "enligne.html"); await complet(pc);
    await pc.click("#creer-ecran"); await pc.waitForSelector("#salon:not([hidden])"); await complet(pc);
    const lien = pc.url().replace("&ecran=1", ""), T = {}, tel = { ...devices["iPhone 13"], defaultBrowserType: undefined };
    for (const [n, q, r, l] of [["Ann", "r", "clues", "en-GB"], ["Ben", "r", "guess", "en-GB"], ["Cléo", "b", "indices", "fr-FR"], ["Dee", "b", "guess", "en-GB"]]) {
      const p = T[n] = await ouvrir({ ...tel, locale: l }, lien); await p.fill("#nom2", n); await p.click("#f-rejoindre button:not([type])");
      await p.locator(".place." + q).getByRole("button", { name: r }).click(); await p.locator(".place li", { hasText: n }).waitFor(); if (l === "en-GB") await complet(p);
    }
    await pc.waitForFunction(() => !document.querySelector("#lancer").disabled); await complet(pc); await photo(pc, "en-salon"); await pc.click("#lancer");
    for (const p of Object.values(T)) await p.waitForSelector(".carte");
    assert.ok(await pc.evaluate(() => [...document.querySelectorAll(".carte .mot")].every((m) => CN_LISTES.en.some((x) => x.mot === m.textContent.replace(/\u00ad/g, "")))));
    const rouge = await pc.locator(".eq.r.actif").count(), [G, D, G2] = rouge ? [T.Ann, T.Ben, T.Cléo] : [T.Cléo, T.Dee, T.Ann];
    await G.waitForSelector(".carte.secret"); const mot = async (c) => (await G.locator(`.carte.secret.c${c} .mot`).first().textContent());
    const indice = async (t) => { await G.fill("#mot-indice", t); await G.locator("#nombres button", { hasText: /^2$/ }).click(); await G.click("#f-indice > button"); };
    await indice("Zebulon"); await D.getByText("Zebulon").first().waitFor(); await D.locator(".carte").nth(3).click(); await D.getByRole("button", { name: "Turn over" }).waitFor(); await complet(D); await photo(D, "en-tel"); await D.locator(".carte").nth(3).click();
    await D.evaluate(() => new Promise((ok) => setTimeout(ok, 400)));
    for (const c of [rouge ? "r" : "b", "x"]) { const m = await mot(c); await D.locator(".carte:not(.vue)", { has: D.getByText(m, { exact: true }) }).click(); await D.getByRole("button", { name: "Turn over" }).click(); await pc.locator(`.carte.vue.c${c}`).first().waitFor(); }
    for (const p of [pc, T.Ann, T.Ben, T.Dee]) { await p.waitForSelector("#fin:not([hidden])"); await complet(p); } assert.match(await T.Cléo.textContent("#fin"), /gagnent/);
    await photo(pc, "en-fin");
    // bouton de langue, et partie reprise
    await T.Ben.click("#langue"); await T.Ben.waitForSelector("#fin:not([hidden])"); assert.match(await T.Ben.textContent("#fin"), /gagnent/); assert.equal(await T.Ben.textContent("#langue"), "English");
    // un refus du jeu arrive dans la langue du joueur
    const x = await ouvrir({ ...tel, ...en }, lien); await x.fill("#nom2", "ann"); await x.click("#f-rejoindre button:not([type])"); await x.getByText("This name is already taken.").waitFor();
    assert.deepEqual(fautes, []); console.log("Version anglaise : tout est bon.");
  } catch (e) { console.error(e, fautes); process.exitCode = 1; } finally { await fin(); }
})();

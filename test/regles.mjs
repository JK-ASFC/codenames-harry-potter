import assert from "node:assert/strict";
import "../js/mots.js"; import "../js/cle.js"; import "../js/moteur.js";
import fs from "node:fs";
const CN_MOTS = CN_LISTES.fr;
const M = CN_MOTEUR, C = CN_CLE;
const non = (f, r) => assert.throws(f, r);
const compte = (k) => ["r", "b", "n", "x"].map((c) => k.filter((x) => x === c).length).join();

// liste de mots
for (const l of Object.values(CN_LISTES)) {
  const plats = l.map((m) => M.plat(m.mot)); assert.deepEqual(plats.filter((x, i) => plats.indexOf(x) !== i), []);
  assert.ok(l.filter((m) => !m.fan).length >= 300); assert.ok(l.every((m) => m.mot.length <= 24));
}
assert.equal(CN_LISTES.en.length, CN_LISTES.fr.length);
// chaque texte du code a sa traduction
const lireJs = (f) => fs.readFileSync(new URL("../js/" + f, import.meta.url), "utf8"), dico = lireJs("langue.js");
for (const f of fs.readdirSync(new URL("../js/", import.meta.url))) for (const m of lireJs(f).matchAll(/(?:\bT\(|\bnon\(|\bk: )"((?:[^"\\]|\\.)+)"/g)) if (f !== "langue.js") assert.ok(dico.includes(`"${m[1]}": "`), f + " : " + m[1]);
// cartes clés
const vues = new Set();
for (let n = 1; n <= 9999; n++) { const k = C.parNumero(n); assert.equal(compte(k.couleurs), k.premiere === "r" ? "9,8,7,1" : "8,9,7,1"); vues.add(k.couleurs.join("")); }
assert.ok(vues.size > 9990); assert.deepEqual(C.parNumero(42), C.parNumero(42));

const mots = CN_MOTS.slice(0, 25).map((m) => m.mot);
function partie(mode = "equipes") {
  const e = M.nouvelle("ABCD");
  for (const n of ["rg", "rd", "bg", "bd"]) { M.agir(e, n, { t: "entrer", nom: n }); }
  if (mode === "duo") M.agir(e, null, { t: "regler", mode }, true);
  M.agir(e, "rg", { t: "placer", equipe: "r", role: "gardien" }); M.agir(e, "rd", { t: "placer", equipe: "r", role: "devineur" });
  if (mode !== "duo") { M.agir(e, "bg", { t: "placer", equipe: "b", role: "gardien" }); M.agir(e, "bd", { t: "placer", equipe: "b", role: "devineur" }); }
  M.agir(e, null, { t: "lancer", mots }, true);
  return e;
}
const idx = (e, c) => e.cle.findIndex((x, i) => x === c && !e.reveles[i]);
const rev = (e, q, c) => M.agir(e, q + "d", { t: "reveler", i: idx(e, c), essais: e.essais, manche: e.manche });
const ind = (e, q, k) => M.agir(e, q + "g", { t: "indice", texte: "Zébulon", nombre: k });

let e = partie(), q = e.tour, o = M.autre(q);
assert.equal(e.cle.filter((c) => c === q).length, 9);
assert.ok(!("cle" in M.vue(e)) && M.vue(e).couleurs.every((c) => c === null)); // la clé ne sort pas
non(() => ind(e, o, 1)); non(() => M.agir(e, q + "d", { t: "indice", texte: "Zébulon", nombre: 1 })); non(() => M.agir(e, "rg", { t: "lancer", mots }), /Seul l'appareil/);
non(() => M.agir(e, q + "g", { t: "indice", texte: "deux mots", nombre: 1 }), /seul mot/);
non(() => M.agir(e, q + "g", { t: "indice", texte: "hermione", nombre: 1 }), /sur la table/);
non(() => M.agir(e, q + "d", { t: "placer", equipe: q, role: "gardien" }));
ind(e, q, 2); non(() => M.agir(e, q + "d", { t: "arreter" }), /au moins une/); non(() => rev(e, o, q));
rev(e, q, q); rev(e, q, q); assert.equal(e.tour, q); rev(e, q, q); assert.equal(e.tour, o); // 2 + 1 essais
ind(e, o, 1); rev(e, o, "n"); assert.equal(e.tour, q);              // Moldu : fin du tour
ind(e, q, 1); rev(e, q, o); assert.equal(e.tour, o);                // mot adverse : fin du tour
ind(e, o, 0); for (let k = 0; k < 3; k++) rev(e, o, o); assert.equal(e.tour, o); M.agir(e, o + "d", { t: "arreter" }); // zéro = sans limite
ind(e, q, 1); M.agir(e, o + "g", { t: "contester" }); assert.equal(e.tour, o); assert.ok(e.penalite);
non(() => M.agir(e, o + "g", { t: "couvrir", i: idx(e, "x") })); M.agir(e, o + "g", { t: "couvrir", i: idx(e, o) }); assert.ok(!e.penalite && e.phase === "indice");
const avant = e.essais; ind(e, o, 1); const i0 = idx(e, o);
M.agir(e, o + "d", { t: "marquer", i: i0 }); assert.deepEqual(e.marques[i0], [o + "d"]); M.agir(e, o + "d", { t: "marquer", i: i0 }); assert.ok(!e.marques[i0]);
M.agir(e, o + "d", { t: "reveler", i: i0, essais: 0, manche: 1 }); non(() => M.agir(e, o + "d", { t: "reveler", i: idx(e, o), essais: 0, manche: 1 }), /déjà/);
M.agir(e, "late", { t: "entrer", nom: "Tard" }); non(() => M.agir(e, "late", { t: "placer", equipe: "r", role: "gardien" })); M.agir(e, "late", { t: "placer", equipe: "r", role: "devineur" });
M.agir(e, null, { t: "remplacer", id: "bg", par: "late" }, true); non(() => M.agir(e, "bg", { t: "placer", equipe: "b", role: "devineur" })); // a vu les couleurs
const tq = e.tour; rev(e, tq, "x"); assert.equal(e.phase, "fin"); assert.equal(e.gagnant, M.autre(tq)); assert.ok(M.vue(e).couleurs.every(Boolean));
const p1 = e.premiere; M.agir(e, null, { t: "lancer", mots }, true); assert.equal(e.premiere, M.autre(p1)); // on alterne
// victoire pendant le tour adverse
e = partie(); q = e.tour; o = M.autre(q); e.cle.forEach((c, i) => { if (c === o) e.reveles[i] = true; }); e.reveles[e.cle.indexOf(o)] = false;
ind(e, q, 1); rev(e, q, o); assert.equal(e.gagnant, o);
// une seule équipe
e = partie("duo"); assert.equal(e.tour, "r");
for (let k = 0; k < 7; k++) { ind(e, "r", -1); rev(e, "r", "n"); assert.equal(e.phase, "adversaire"); M.agir(e, "rg", { t: "couvrir", i: idx(e, "b") }); assert.equal(e.phase, "indice"); }
ind(e, "r", -1); for (let k = 0; k < 9; k++) rev(e, "r", "r"); assert.equal(e.gagnant, "r"); assert.equal(M.vue(e).restes.b, 1);
non(() => M.agir(partie(), "x", { t: "entrer", nom: "RG" }), /déjà pris/);
console.log("Règles : tout est bon,", CN_LISTES.fr.length, "mots par langue.");

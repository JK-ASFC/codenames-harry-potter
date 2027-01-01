(function () {
  "use strict";
  const T = window.CN_T;
  const { el, dessin, couper, choixLangue } = window.CN_UI, $ = (id) => document.getElementById(id);
  let mots = "tous"; const reste = { cles: true, jetons: true };
  const feuilles = (liste, n, cls, f) => { const r = []; for (let i = 0; i < liste.length; i += n) r.push(el("section", { class: "feuille " + cls }, liste.slice(i, i + n).map(f))); return r; };
  // comme dans le vrai jeu, le mot se lit des deux côtés de la table
  const mot = (m) => { const c = el("div", { class: "pm" }, el("span", { class: "haut", "aria-hidden": "true" }, couper(m)), el("span", { class: "bas" }, couper(m))); c.style.setProperty("--l", m.length); return c; };
  const cle = (n) => { const k = window.CN_CLE.parNumero(n); return el("div", { class: "pc " + k.premiere }, el("div", { class: "pg" }, k.couleurs.map((c) => el("i", { class: "c" + c, html: dessin(c) }))), el("small", {}, T("n° {n}", { n }))); };
  const jeton = (c) => el("div", { class: "pj c" + c, html: dessin(c) });
  function dessiner() {
    const faciles = window.CN_MOTS.filter((m) => !m.fan).map((m) => m.mot), tous = window.CN_MOTS.map((m) => m.mot);
    choixLangue($("langue-mots"), dessiner);
    const choix = (id, l, actif, f) => $(id).replaceChildren(...l.map(([k, t]) => el("button", { type: "button", "aria-pressed": String(actif(k)), onclick: () => { f(k); dessiner(); } }, t)));
    choix("p-mots", [["tous", T("Les {n} mots", { n: tous.length })], ["faciles", T("Les {n} mots pour tous", { n: faciles.length })], ["non", T("Aucun")]], (k) => k === mots, (k) => { mots = k; });
    choix("p-reste", [["cles", T("40 cartes clés")], ["jetons", T("Les jetons de couleur")]], (k) => reste[k], (k) => { reste[k] = !reste[k]; });
    const f = [
      ...(mots === "non" ? [] : feuilles(mots === "tous" ? tous : faciles, 24, "f-mots", mot)),
      ...(reste.cles ? feuilles(Array.from({ length: 40 }, (_, i) => i + 1), 12, "f-cles", cle) : []),
      ...(reste.jetons ? feuilles([...Array(9).fill("r"), ...Array(9).fill("b"), ...Array(7).fill("n"), "x"], 27, "f-jetons", jeton) : [])];
    $("feuilles").replaceChildren(...f);
    $("total").textContent = f.length ? T(f.length > 1 ? "{n} feuilles A4" : "{n} feuille A4", { n: f.length }) : T("Choisis au moins une chose.");
    $("imprimer").disabled = !f.length;
  }
  $("imprimer").onclick = () => window.print();
  dessiner();
})();

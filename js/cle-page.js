(function () {
  "use strict";
  const T = window.CN_T;
  const { el, dessin, NOMS } = window.CN_UI, $ = (id) => document.getElementById(id);
  function grille(k) {
    return el("div", { class: "cle " + k.premiere, role: "img", "aria-label": T("Carte clé, ligne par ligne : {couleurs}", { couleurs: k.couleurs.map((c) => NOMS[c]).join(", ") }) }, k.couleurs.map((c) => el("i", { class: "c" + c, html: dessin(c) })));
  }
  function voir(n) {
    if (!/^\d{1,4}$/.test(n) || +n < 1) { $("err").textContent = T("Tape un numéro entre 1 et 9999."); $("err").hidden = false; return; }
    const k = window.CN_CLE.parNumero(n);
    $("err").hidden = true; $("num").value = k.numero;
    $("titre").textContent = T(k.premiere === "r" ? "Carte n° {n} · les Rouges commencent" : "Carte n° {n} · les Bleus commencent", { n: k.numero });
    $("grille").replaceChildren(grille(k));
    $("choisir").hidden = true; $("carte").hidden = false;
  }
  $("f").onsubmit = (e) => { e.preventDefault(); voir($("num").value.trim()); };
  $("hasard").onclick = () => voir(String(1 + Math.floor(window.CN_CLE.sur() * 9999)));
  $("cacher").onclick = () => { $("carte").hidden = true; $("choisir").hidden = false; };
})();

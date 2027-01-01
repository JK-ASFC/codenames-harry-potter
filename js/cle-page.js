(function () {
  "use strict";
  const { el, dessin, NOMS } = window.CN_UI, $ = (id) => document.getElementById(id);
  function grille(k) {
    return el("div", { class: "cle " + k.premiere, role: "img", "aria-label": "Carte clé, ligne par ligne : " + k.couleurs.map((c) => NOMS[c]).join(", ") }, k.couleurs.map((c) => el("i", { class: "c" + c, html: dessin(c) })));
  }
  function voir(n) {
    if (!/^\d{1,4}$/.test(n) || +n < 1) { $("err").textContent = "Tape un numéro entre 1 et 9999."; $("err").hidden = false; return; }
    const k = window.CN_CLE.parNumero(n);
    $("err").hidden = true; $("num").value = k.numero;
    $("titre").textContent = `Carte n° ${k.numero} · les ${k.premiere === "r" ? "Rouges" : "Bleus"} commencent`;
    $("grille").replaceChildren(grille(k));
    $("choisir").hidden = true; $("carte").hidden = false;
  }
  $("f").onsubmit = (e) => { e.preventDefault(); voir($("num").value.trim()); };
  $("hasard").onclick = () => voir(String(1 + Math.floor(window.CN_CLE.sur() * 9999)));
  $("cacher").onclick = () => { $("carte").hidden = true; $("choisir").hidden = false; };
})();

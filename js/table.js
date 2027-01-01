(function () {
  "use strict";
  const { carte, el, tirer, lire, garder } = window.CN_UI, $ = (id) => document.getElementById(id);
  let p = lire("cnhp.table", null), fans = lire("cnhp.fans", false), choisi = 0;
  const neuf = () => { p = { mots: tirer(fans), c: Array(25).fill(null) }; };
  if (!p || !Array.isArray(p.mots) || p.mots.length !== 25) neuf();
  function dessiner() {
    garder("cnhp.table", p);
    $("plateau").replaceChildren(...p.mots.map((m, i) => el("li", {}, carte(m, { couleur: p.c[i], vue: !!p.c[i], clic: () => { choisi = i; $("c-mot").textContent = m; $("couleur").showModal(); } }))));
    const n = (q) => p.c.filter((x) => x === q).length;
    $("nr").textContent = n("r"); $("nb").textContent = n("b");
    $("qui").textContent = n("x") ? "Carte noire !" : "";
    $("niveau").replaceChildren(...[[false, "Pour tous"], [true, "Grands fans"]].map(([k, t]) => el("button", { type: "button", "aria-pressed": String(k === fans), onclick: () => { fans = k; garder("cnhp.fans", k); dessiner(); } }, t)));
  }
  $("couleur").addEventListener("click", (e) => {
    const c = e.target.dataset.c; if (c === undefined) return;
    if (c !== "non") { p.c[choisi] = c || null; dessiner(); }
    $("couleur").close();
  });
  const changer = () => { neuf(); dessiner(); };
  $("nouveau").onclick = () => (p.c.some(Boolean) ? $("sur").showModal() : changer());
  $("sur-oui").onclick = () => { $("sur").close(); changer(); };
  $("sur-non").onclick = () => $("sur").close();
  $("aide").onclick = () => { $("explique").hidden = !$("explique").hidden; if (!$("explique").hidden) $("explique").scrollIntoView({ block: "nearest" }); };
  $("qr").innerHTML = window.CN_QR.svg(new URL("cle.html", location.href).href, { label: "QR code vers la carte clé", dark: "#211b16", light: "#f4ecdb" });
  dessiner();
})();

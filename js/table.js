(function () {
  "use strict";
  const T = window.CN_T;
  const { carte, el, tirer, lire, garder, choix, choixLangue } = window.CN_UI, $ = (id) => document.getElementById(id);
  let p = lire("cnhp.table", null), fans = lire("cnhp.fans", false), choisi = 0;
  const neuf = () => { p = { mots: tirer(fans), c: Array(25).fill(null) }; };
  if (!p || !Array.isArray(p.mots) || p.mots.length !== 25) neuf();
  let tournee = null;
  function dessiner() {
    garder("cnhp.table", p);
    $("plateau").replaceChildren(...p.mots.map((m, i) => el("li", {}, carte(m, { couleur: p.c[i], vue: !!p.c[i], clic: () => { choisi = i; $("c-mot").textContent = m; $("couleur").showModal(); } }))));
    if (tournee !== null) { const c = $("plateau").children[tournee].firstChild; c.classList.add("tourne"); window.CN_MAGIE.carte(p.c[tournee], c); if (p.c[tournee] === "x") { $("plateau").classList.add("tremble"); setTimeout(() => $("plateau").classList.remove("tremble"), 600); } tournee = null; }
    const n = (q) => p.c.filter((x) => x === q).length;
    $("nr").textContent = n("r"); $("nb").textContent = n("b");
    $("qui").textContent = n("x") ? T("Carte noire !") : "";
    choix($("niveau"), [[false, T("Pour tous")], [true, T("Grands fans")]], fans, (k) => { fans = k; garder("cnhp.fans", k); dessiner(); });
    choixLangue($("langue-mots"), dessiner);
  }
  $("couleur").addEventListener("click", (e) => {
    const c = e.target.dataset.c; if (c === undefined) return;
    if (c !== "non") { p.c[choisi] = c || null; if (c) tournee = choisi; }
    $("couleur").close(); dessiner();
  });
  const changer = () => { neuf(); dessiner(); };
  $("nouveau").onclick = () => (p.c.some(Boolean) ? $("sur").showModal() : changer());
  $("sur-oui").onclick = () => { $("sur").close(); changer(); };
  $("sur-non").onclick = () => $("sur").close();
  $("aide").onclick = () => { $("explique").hidden = !$("explique").hidden; if (!$("explique").hidden) $("explique").scrollIntoView({ block: "nearest" }); };
  $("qr").innerHTML = window.CN_QR.svg(new URL("cle.html", location.href).href, { label: T("QR code vers la carte clé"), dark: "#211b16", light: "#f4ecdb" });
  dessiner();
})();

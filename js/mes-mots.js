(function () {
  "use strict";
  const T = window.CN_T;
  const { el, plat, nettoyer, valable, enregistrer, mesMots, base, choixLangue, langueMots, changerLangue } = window.CN_UI, $ = (id) => document.getElementById(id);
  let ouvert = null, raz = false;
  const dire = (id, m) => { $(id).textContent = m || ""; $(id).hidden = !m; };
  const sauver = (p) => { const r = enregistrer(p); if (!r) dessiner(); return r && T(r); };
  const existe = (mot, sauf) => window.CN_MOTS.some((m) => m.mot !== sauf && plat(m.mot) === plat(mot));
  const pourquoi = (mot) => (mot.length > 24 ? T("24 caractères au plus") : T("il faut au moins une lettre"));

  function dessiner() {
    choixLangue($("langue-mots"), () => { raz = false; dire("erreur", ""); dessiner(); });
    const q = plat(nettoyer($("cherche").value)), p = mesMots(), groupes = new Map();
    window.CN_MOTS.forEach((m) => { if (plat(m.mot).includes(q)) { if (!groupes.has(m.famille)) groupes.set(m.famille, []); groupes.get(m.famille).push(m); } });
    const partis = Object.keys(p.modifs).filter((o) => p.modifs[o] === null && plat(o).includes(q));
    const bloc = (titre, l) => [el("h2", {}, titre), el("ul", { class: "mots" }, l.map((b) => el("li", {}, b)))];
    $("listes").replaceChildren(...[...groupes].flatMap(([f, l]) => bloc(T(f), l.map((m) => el("button", { type: "button", class: m.origine && p.modifs[m.origine] && "change", onclick: () => ouvrir(m) }, m.mot, m.fan && el("small", {}, ` (${T("grands fans")})`))))),
      ...(partis.length ? bloc(T("Retirés du jeu, touche un mot pour le remettre"), partis.map((o) => el("button", { type: "button", class: "parti", "aria-label": T("Remettre {mot}", { mot: o }), onclick: () => {
        const n = mesMots(); delete n.modifs[o]; dire("erreur", existe(o) ? T("« {mot} » est déjà dans la liste.", { mot: o }) : sauver(n)); } }, o))) : []),
      ...(!groupes.size && !partis.length ? [el("p", {}, T("Aucun mot ne correspond."))] : []));
    const faciles = window.CN_MOTS.filter((m) => !m.fan).length;
    $("info").textContent = T("{n} mots en jeu, dont {f} pour tous. Ajoutés par toi : {a}.", { n: window.CN_MOTS.length, f: faciles, a: p.ajouts.length });
    const change = p.ajouts.length || Object.keys(p.modifs).length;
    $("zone-raz").replaceChildren(...(!change ? [] : raz ? [el("strong", {}, T("Effacer tous tes changements ?")), el("button", { type: "button", onclick: () => { raz = false; sauver({}); } }, T("Oui")), el("button", { type: "button", class: "sobre", onclick: () => { raz = false; dessiner(); } }, T("Non"))]
      : [el("button", { type: "button", class: "sobre", onclick: () => { raz = true; dessiner(); } }, T("Revenir à la liste d'origine"))]));
  }

  $("f-ajout").onsubmit = (e) => {
    e.preventDefault();
    const p = mesMots(), refus = [], mis = new Set(), fan = $("fan-ajout").checked;
    const saisis = $("nouveaux").value.split(/[\n,;]+/).map(nettoyer).filter(Boolean);
    if (!saisis.length) return dire("erreur", T("Écris au moins un mot."));
    saisis.forEach((mot) => {
      if (!valable(mot)) refus.push([mot, pourquoi(mot)]);
      else if (existe(mot) || mis.has(plat(mot))) refus.push([mot, T("déjà dans la liste")]);
      else if (p.ajouts.length >= 1000) refus.push([mot, T("1000 ajouts au plus")]);
      else { mis.add(plat(mot)); p.ajouts.push({ mot, fan }); }
    });
    const r = mis.size ? sauver(p) : null;
    if (r) return dire("erreur", r);
    $("nouveaux").value = refus.map((x) => x[0]).join("\n");
    dire("erreur", refus.length ? T("Pas ajouté : {mots}.", { mots: refus.map(([m, c]) => `${m} (${c})`).join(", ") }) : "");
  };

  function ouvrir(m) {
    ouvert = m; const change = m.origine && mesMots().modifs[m.origine];
    $("mot").value = m.mot; $("fan").checked = m.fan; dire("err-mot", "");
    $("origine").textContent = change ? T("Mot d'origine : {mot}", { mot: m.origine }) : ""; $("origine").hidden = $("remettre").hidden = !change;
    $("fiche").showModal();
  }
  const finir = (r) => { if (r) dire("err-mot", r); else $("fiche").close(); };
  $("f-mot").onsubmit = (e) => {
    e.preventDefault();
    const mot = nettoyer($("mot").value), fan = $("fan").checked, p = mesMots();
    if (!valable(mot)) return dire("err-mot", mot ? T("Mot refusé : {raison}.", { raison: pourquoi(mot) }) : T("Écris un mot."));
    if (existe(mot, ouvert.mot)) return dire("err-mot", T("Ce mot est déjà dans la liste."));
    if (ouvert.ajout) Object.assign(p.ajouts.find((x) => x.mot === ouvert.mot), { mot, fan });
    else { const b = base().find((x) => x.mot === ouvert.origine); if (b.mot === mot && b.fan === fan) delete p.modifs[b.mot]; else p.modifs[b.mot] = { mot, fan }; }
    finir(sauver(p));
  };
  $("retirer").onclick = () => { const p = mesMots(); if (ouvert.ajout) p.ajouts = p.ajouts.filter((x) => x.mot !== ouvert.mot); else p.modifs[ouvert.origine] = null; finir(sauver(p)); };
  $("remettre").onclick = () => { if (existe(ouvert.origine, ouvert.mot)) return dire("err-mot", T("Le mot d'origine est déjà dans la liste.")); const p = mesMots(); delete p.modifs[ouvert.origine]; finir(sauver(p)); };
  $("fermer").onclick = () => $("fiche").close();
  $("cherche").oninput = dessiner;

  $("exporter").onclick = () => {
    const a = el("a", { href: URL.createObjectURL(new Blob([JSON.stringify({ jeu: "mots-de-sorciers", langue: langueMots(), ...mesMots() }, null, 1)], { type: "application/json" })), download: "mes-mots.json" });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  $("importer").onclick = () => $("fichier").click();
  $("fichier").onchange = async () => {
    const f = $("fichier").files[0]; $("fichier").value = ""; if (!f) return;
    try { if (f.size > 500000) throw 0; const d = JSON.parse(await f.text()); if (d.jeu !== "mots-de-sorciers") throw 0; changerLangue(d.langue === "en" ? "en" : "fr"); const r = sauver(d); dessiner(); dire("erreur", r); }
    catch (e) { dire("erreur", T("Ce fichier n'est pas une liste de mots de ce jeu.")); }
  };
  dessiner();
})();

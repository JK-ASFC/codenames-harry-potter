(function () {
  "use strict";
  const { el, carte, dessin, NOMS, tirer, lire, garder } = window.CN_UI, M = window.CN_MOTEUR;
  const $ = (id) => document.getElementById(id);
  const P = new URLSearchParams(location.search);
  const EQ = { r: "Rouges", b: "Bleus" };
  let dernierDessin = "", retournees = {}, S = null, ecran = false, visee = null, nombre = null, occupe = false, erreur = "", avant = null, minuteurErreur, grandsFans = lire("cnhp.fans", false), confirme = null;

  const dire = (m) => { erreur = m; clearTimeout(minuteurErreur); if (m) minuteurErreur = setTimeout(() => { erreur = ""; $("erreur").hidden = true; }, 6000); $("erreur").textContent = m; $("erreur").hidden = !m; };
  let file = Promise.resolve();
  function faire(a) { // une action après l'autre, dans l'ordre des appuis
    return (file = file.then(async () => {
      dire("");
      try { await S.agir(a); return true; } catch (x) { dire(x.message); return false; } finally { confirme = null; dessiner(); }
    }));
  }

  /* ---------- Entrée ---------- */
  const code = (P.get("partie") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  $("nom").value = $("nom2").value = lire("cnhp.nom", "");
  if (code.length === 4) { $("code").value = code; $("bloc-creer").hidden = true; $("bloc-code").hidden = true; $("titre-entree").textContent = "Rejoindre la partie " + code; }
  const empreinte = () => ($("code").value.toUpperCase() === code ? P.get("k") || "" : "");

  async function entrer(o, nom) {
    if (occupe) return;
    if (nom !== null && !nom.trim()) return dire("Écris ton prénom.");
    occupe = true; dire("");
    try {
      if (!S || o.creer || S.code !== o.code) S = await window.CN_SALON.ouvrir({ ...o, change: dessiner });
      if (!S.maitre) {
        $("attente").hidden = false;
        await new Promise((ok, ko) => { const d = Date.now(), t = setInterval(() => {
          if (S.vue) { clearInterval(t); ok(); } else if (Date.now() - d > 12000) { clearInterval(t); ko(new Error("Aucune partie ne répond avec ce code. Vérifie les lettres, et que l'appareil qui l'a créée garde la page ouverte.")); }
        }, 150); });
      }
      ecran = nom === null;
      if (!ecran) {
        garder("cnhp.nom", nom.trim());
        await S.agir({ t: "entrer", nom });
        garder("cnhp.dans", S.code);
      }
      const u = new URL(S.lien()); if (ecran) u.searchParams.set("ecran", "1");
      history.replaceState(null, "", u);
      $("entree").hidden = true; $("salle").hidden = false;
      veille();
    } catch (x) { dire(x.message); if (!/prénom/.test(x.message)) S = S && S.vue ? S : null; }
    finally { occupe = false; $("attente").hidden = true; if (S && !$("salle").hidden) dessiner(); }
  }
  $("creer-ecran").onclick = () => entrer({ creer: true }, null);
  $("f-creer").onsubmit = (e) => { e.preventDefault(); entrer({ creer: true }, $("nom").value); };
  $("f-rejoindre").onsubmit = (e) => { e.preventDefault(); rejoindre($("nom2").value); };
  $("regarder").onclick = () => rejoindre(null);
  function rejoindre(nom) {
    const c = $("code").value.toUpperCase().trim();
    if (!/^[A-Z]{4}$/.test(c)) return dire("Le code fait 4 lettres.");
    entrer({ code: c, empreinte: empreinte() }, nom);
  }
  // Après un rechargement de la page : on revient directement dans la partie
  const sauvee = lire("cnhp.hote", null);
  if (code.length === 4 && (P.get("ecran") || (sauvee && sauvee.e && sauvee.e.code === code))) {
    const j = sauvee && sauvee.e && sauvee.e.code === code && sauvee.e.joueurs.find((x) => x.nom === lire("cnhp.nom", ""));
    entrer({ code, empreinte: empreinte() }, P.get("ecran") || !j ? null : j.nom);
  } else if (code.length === 4 && lire("cnhp.dans", "") === code && lire("cnhp.nom", "")) rejoindre(lire("cnhp.nom", ""));
  async function veille() { try { await navigator.wakeLock.request("screen"); } catch (e) { /* facultatif */ } }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && S) veille(); });

  /* ---------- Affichage ---------- */
  const moi = () => S.vue.joueurs.find((j) => j.id === S.moi);
  const nomDe = (id) => (S.vue.joueurs.find((j) => j.id === id) || {}).nom || "?";
  const absent = (j) => S.presents && !S.presents.includes(j.id);
  const bouton = (texte, clic, cls) => el("button", { type: "button", class: cls, onclick: clic }, texte);
  function confirmer(cle, texte, question, action, cls) { // deux appuis pour les actions importantes
    return confirme === cle ? [el("strong", {}, question), bouton("Oui", action, cls), bouton("Non", () => { confirme = null; dessiner(); }, "sobre")]
      : [bouton(texte, () => { confirme = cle; dessiner(); }, cls || "sobre")];
  }

  function dessiner() {
    if (!S || !S.vue || $("salle").hidden) return;
    const v = S.vue, j = ecran ? null : moi();
    document.body.classList.toggle("grand", ecran && v.phase !== "salon");
    const panne = !S.relie ? "Connexion coupée, nouvelle tentative…" : !S.maitre && Date.now() - S.dernier > 14000 ? "L'appareil qui a créé la partie ne répond plus. Sa page doit rester ouverte à l'écran : la partie reprendra toute seule." : "";
    $("panne").hidden = !panne; $("panne").textContent = panne;
    const etat = JSON.stringify([v, S.cle, S.presents, visee, nombre, confirme, grandsFans, ecran]);
    if (etat === dernierDessin) return; dernierDessin = etat;
    $("salon").classList.toggle("invite", !S.maitre && !ecran); $("salon").hidden = v.phase !== "salon"; $("jeu").hidden = v.phase === "salon";
    if (v.phase === "salon") salon(v, j); else jeu(v, j);
    maitre(v);
  }

  let qrFait = "";
  function salon(v, j) {
    avant = null;
    $("le-code").textContent = v.code;
    if (qrFait !== S.lien()) { qrFait = S.lien(); $("qr").innerHTML = window.CN_QR.svg(qrFait, { label: "QR code pour rejoindre la partie", dark: "#211b16", light: "#f4ecdb" }); }
    $("equipes").replaceChildren(...(v.mode === "duo" ? ["r"] : ["r", "b"]).map((q) => {
      const membres = v.joueurs.filter((x) => x.equipe === q), g = membres.find((x) => x.role === "gardien");
      const nom = (x) => el("li", { class: absent(x) && "absent" }, x.nom);
      const place = (role, texte) => j && !(j.equipe === q && j.role === role) && bouton(texte, () => faire({ t: "placer", equipe: q, role }), "petit");
      return el("section", { class: "place " + q }, el("h2", {}, "Équipe " + (q === "r" ? "rouge" : "bleue")),
        el("h3", {}, "Gardien du Secret"), g ? el("ul", {}, nom(g)) : place("gardien", "Je donne les indices") || el("p", {}, "Place libre"),
        el("h3", { style: "margin-top:.8rem" }, "Chercheurs"), el("ul", {}, membres.filter((x) => x.role === "devineur").map(nom)), place("devineur", "Je devine"));
    }));
    const sans = v.joueurs.filter((x) => !x.equipe);
    $("sans").textContent = sans.length ? "Sans équipe : " + sans.map((x) => x.nom).join(", ") : "";
    const manque = M.verifierDepart(v);
    $("manque").textContent = S.maitre ? manque || "Tout le monde est prêt." : manque || "La partie va être lancée depuis l'appareil qui l'a créée.";
    $("reglages").hidden = !S.maitre;
    if (S.maitre) {
      const choix = (id, opts, val, f) => $(id).replaceChildren(...opts.map(([k, t]) => el("button", { type: "button", "aria-pressed": String(k === val), onclick: () => f(k) }, t)));
      choix("r-mode", [["equipes", "Deux équipes"], ["duo", "Une seule équipe (2 ou 3 joueurs)"]], v.mode, (k) => faire({ t: "regler", mode: k }));
      choix("r-mots", [[false, "Pour tous"], [true, "Avec les mots de grands fans"]], grandsFans, (k) => { grandsFans = k; garder("cnhp.fans", k); dessiner(); });
      choix("r-chrono", [[0, "Aucun"], [60, "1 min"], [90, "1 min 30"], [120, "2 min"], [180, "3 min"]], v.chrono, (k) => faire({ t: "regler", chrono: k }));
      $("lancer").disabled = !!manque;
      $("triche").hidden = !j || j.role !== "devineur";
    }
  }
  const lancer = () => faire({ t: "lancer", mots: tirer(grandsFans) });
  $("lancer").onclick = lancer;

  function jeu(v, j) {
    const fini = v.phase === "fin", aMoi = j && j.equipe === v.tour, gardien = j && j.role === "gardien", devine = v.phase === "devine" && aMoi && j.role === "devineur";
    const rival = v.phase === "adversaire" && gardien, bonus = v.phase === "indice" && v.penalite && aMoi && gardien;
    if (visee !== null && (!(devine || rival || bonus) || v.couleurs[visee])) visee = null;
    $("score").replaceChildren(...["r", "b"].map((q) => el("div", { class: `eq ${q} ${!fini && v.tour === q && v.phase !== "adversaire" ? "actif" : ""}` },
      el("b", {}, String(v.restes[q])), el("span", {}, EQ[q], el("br"), el("small", {}, v.restes[q] > 1 ? "mots à trouver" : "mot à trouver")))));
    $("score").insertBefore(el("div", { class: "tour" }, fini ? "Partie finie" : el("span", { id: "chrono" })), $("score").lastChild);

    // cartes
    if (!avant || avant.manche !== v.manche) retournees = {};
    else v.reveles.forEach((x, i) => { if (x && !avant.reveles[i]) retournees[i] = Date.now(); });
    $("plateau").replaceChildren(...v.mots.map((mot, i) => {
      const vue = v.reveles[i], c = v.couleurs[i] || (!ecran && S.cle && S.cle[i]);
      const qui = (v.marques[i] || []).map(nomDe).join(", ");
      let clic = null;
      if (!vue && devine) clic = () => { const meme = visee === i; visee = meme ? null : i; dessiner(); faire({ t: "marquer", i }); };
      if (!vue && (rival && c === "b" || bonus && c === j.equipe)) clic = () => { visee = visee === i ? null : i; dessiner(); };
      const n = carte(mot, { couleur: c, vue, secret: !vue && !!c, visee: visee === i || !!qui, qui, clic });
      const age = Date.now() - (retournees[i] || 0);
      if (age < 550) { n.classList.add("tourne"); n.style.animationDelay = `-${age}ms`; }
      return el("li", {}, n);
    }));
    avant = { manche: v.manche, reveles: v.reveles };

    // indice et fin
    $("fin").hidden = !fini;
    if (fini) {
      const q = v.gagnant, duo = v.mode === "duo";
      $("fin").className = "fin " + q;
      const titre = duo ? (q === "r" ? "Gagné !" : "Perdu…") : (q === "r" ? "Les Rouges gagnent !" : "Les Bleus gagnent !");
      const texte = v.raison === "noire" ? (duo ? "Vous avez" : "L'autre équipe a") + " retourné la carte noire."
        : duo ? (q === "r" ? `Score : ${v.restes.b}, le nombre de mots bleus encore cachés.` : "Tous les mots bleus ont été découverts.") : "Tous leurs mots sont trouvés.";
      $("fin").replaceChildren(el("h2", {}, titre), el("p", {}, texte + (duo ? "" : ` Victoires : Rouges ${v.victoires.r}, Bleus ${v.victoires.b}.`)));
    }
    $("indice").hidden = fini;
    $("indice").replaceChildren(...(v.indice ? [el("div", {}, el("span", { class: "mot-indice" }, v.indice), el("span", { class: "nb" }, v.nombre === M.ILLIMITE ? "∞" : String(v.nombre))),
      el("small", { class: "doux" }, v.max ? `Encore ${v.max - v.essais} carte${v.max - v.essais > 1 ? "s" : ""} au plus` : "Autant de cartes que vous voulez")]
      : [el("p", { class: "doux", style: "margin:auto" }, v.phase === "adversaire" ? "Au tour des Bleus, joués par le jeu : le Gardien du Secret couvre un mot bleu." : `Le Gardien du Secret des ${EQ[v.tour]} cherche un indice…`)]));

    // zone d'action
    const donne = v.phase === "indice" && aMoi && gardien && !ecran;
    $("f-indice").hidden = !donne;
    if (donne) $("nombres").replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0, M.ILLIMITE].map((n) => el("button", { type: "button", "aria-pressed": String(nombre === n), "aria-label": n < 0 ? "illimité" : String(n), onclick: () => { nombre = n; dessiner(); } }, n < 0 ? "∞" : String(n))));
    else nombre = null;
    const A = [];
    if (!ecran && !fini) {
      if (devine) {
        A.push(el("p", {}, visee === null ? "Touche une carte pour la montrer à ton équipe." : `« ${v.mots[visee]} » : retourner cette carte ?`));
        A.push(el("div", { class: "rangee" }, visee !== null && bouton("Retourner la carte", () => { const i = visee; visee = null; faire({ t: "reveler", i, essais: v.essais, manche: v.manche }); }),
          v.essais > 0 && confirmer("stop", "Finir le tour", "Passer la main ?", () => faire({ t: "arreter" }))));
      } else if (rival || bonus) {
        A.push(el("p", {}, bonus ? "L'indice adverse est refusé : touche un de tes mots pour le couvrir gratuitement, ou donne directement ton indice." : "Touche le mot bleu que les Bleus trouvent ce tour-ci."));
        if (visee !== null) A.push(bouton(`Couvrir « ${v.mots[visee]} »`, () => { const i = visee; visee = null; faire({ t: "couvrir", i }); }));
      } else if (v.phase === "devine" && gardien && !aMoi) {
        A.push(el("div", { class: "rangee" }, confirmer("refus", "Refuser cet indice", "L'indice ne respecte pas les règles ?", () => faire({ t: "contester" }))));
      } else if (v.phase === "devine" && gardien) A.push(el("p", {}, "Ton équipe réfléchit. Ne dis rien, ne montre rien !"));
      else if (j && j.role === "spectateur" && j.vu !== v.manche) A.push(el("p", {}, "La partie est lancée. Viens deviner avec :"), el("div", { class: "rangee" }, (v.mode === "duo" ? ["r"] : ["r", "b"]).map((q) => bouton("les " + EQ[q], () => faire({ t: "placer", equipe: q, role: "devineur" }), "p" + q))));
      else if (!donne) A.push(el("p", {}, v.phase === "indice" ? (aMoi ? "Ton équipe attend son indice." : "C'est à l'autre équipe.") : "L'autre équipe réfléchit."));
    }
    if (fini) A.push(S.maitre ? el("div", { class: "rangee" }, bouton("Rejouer", lancer), bouton("Changer les équipes", () => faire({ t: "salon" }), "sobre")) : el("p", {}, "La prochaine partie se lance depuis l'appareil qui a créé celle-ci."));
    $("actions").replaceChildren(...A);
    $("zone").hidden = !A.length && !donne;
    $("zone").classList.toggle("action", !donne);

    $("journal").replaceChildren(...v.journal.slice().reverse().map((l) => {
      const q = el("span", { class: "t" + l.e }, EQ[l.e]);
      if (l.t === "indice") return el("li", {}, q, ` · ${l.n} : `, el("strong", {}, `${l.x} ${l.k < 0 ? "∞" : l.k}`));
      if (l.t === "mot") return el("li", {}, q, ` · ${l.n} retourne `, el("span", { class: "t" + l.c }, `${l.x} (${NOMS[l.c]})`));
      if (l.t === "stop") return el("li", {}, q, ` · ${l.n} passe la main`);
      if (l.t === "refus") return el("li", {}, q, ` · ${l.n} refuse l'indice « ${l.x} »`);
      if (l.t === "couvre") return el("li", {}, q, ` · ${l.x} est couvert`);
      return el("li", {}, q, v.mode === "duo" && l.e === "b" ? " · le jeu gagne" : " · victoire !");
    }));
    $("presents").replaceChildren(...v.joueurs.filter((x) => x.equipe).sort((a, b) => (b.equipe > a.equipe) - (b.equipe < a.equipe) || (b.role === "gardien") - (a.role === "gardien"))
      .map((x) => el("li", { class: absent(x) && "absent" }, el("span", { class: "t" + x.equipe }, x.nom + (x.role === "gardien" ? " (Gardien du Secret)" : "")))));
    temps();
  }
  $("f-indice").onsubmit = async (e) => {
    e.preventDefault();
    const texte = $("mot-indice").value.trim();
    const refus = M.refusIndice({ ...S.vue }, texte); if (refus) return dire(refus);
    if (nombre === null) return dire("Choisis un nombre : combien de mots vont avec ton indice ?");
    const proche = M.ressemble(S.vue, texte);
    if (proche && $("proche").dataset.pour !== texte) { $("proche").dataset.pour = texte; $("proche").textContent = `« ${texte} » ressemble à « ${proche} », encore sur la table. Si c'est la même famille de mots, c'est interdit. Sinon, envoie encore une fois.`; $("proche").hidden = false; return; }
    $("proche").hidden = true;
    if (await faire({ t: "indice", texte, nombre })) $("mot-indice").value = "";
  };
  function temps() {
    const n = $("chrono"); if (!n || !S) return;
    const v = S.vue, qui = v.phase === "adversaire" ? "Tour des Bleus" : v.tour === "r" ? "Aux Rouges" : "Aux Bleus";
    const r = v.chrono && v.phase !== "adversaire" ? v.chrono - Math.floor((Date.now() - v.depuis) / 1000) : null;
    n.replaceChildren(qui, ...(r === null ? [] : [el("br"), r > 0 ? `${Math.floor(Math.min(r, v.chrono) / 60)}:${String(Math.min(r, v.chrono) % 60).padStart(2, "0")}` : "Temps écoulé !"]));
  }
  setInterval(temps, 1000);

  let gestionVue = "";
  function maitre(v) {
    $("gestion").hidden = !S.maitre;
    if (!S.maitre) return;
    const empreinteVue = JSON.stringify([v.joueurs, v.phase, S.presents, confirme]);
    if (empreinteVue === gestionVue) return; gestionVue = empreinteVue; // ne ferme pas une liste ouverte
    $("gens").replaceChildren(...v.joueurs.map((x) => {
      const autres = v.joueurs.filter((y) => y !== x && y.role !== "gardien");
      const liste = x.role === "gardien" && M.enJeu(v) && autres.length ? el("select", { "aria-label": "Remplacer " + x.nom, style: "width:auto", onchange: (e) => e.target.value && faire({ t: "remplacer", id: x.id, par: e.target.value }) },
        el("option", { value: "" }, "Remplacer par…"), autres.map((y) => el("option", { value: y.id }, y.nom))) : null;
      return el("li", { class: absent(x) && "absent" }, el("span", {}, x.nom), liste || (x.id !== S.moi && el("span", { class: "rangee" }, confirmer("ret" + x.id, "Retirer", "Sûr ?", () => faire({ t: "retirer", id: x.id }), "petit sobre"))));
    }));
    $("abandon").replaceChildren(...(M.enJeu(v) ? confirmer("abandon", "Arrêter cette partie", "Revenir à la salle d'attente ?", () => faire({ t: "salon" })) : []));
  }
  $("partager").onclick = async () => {
    try { if (navigator.share) await navigator.share({ title: "Mots de Sorciers", url: S.lien() }); else { await navigator.clipboard.writeText(S.lien()); $("partager").textContent = "Lien copié"; } } catch (e) { /* annulé */ }
  };
})();

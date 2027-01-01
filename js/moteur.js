/* Règles du jeu, sans affichage ni réseau : seul l'appareil qui a créé la partie les fait tourner.
   e = état complet (avec la clé des couleurs). vue(e) = ce que tout le monde a le droit de voir. */
(function (racine) {
  "use strict";
  const C = racine.CN_CLE;
  const ILLIMITE = -1;
  const autre = (q) => (q === "r" ? "b" : "r");
  // message en français + clé et valeurs, pour que chaque appareil l'affiche dans sa langue
  const remplir = (k, p) => k.replace(/\{(\w+)\}/g, (_, x) => (p || {})[x]);
  const non = (k, p) => { if (k.k) ({ k, p } = k); throw Object.assign(new Error(remplir(k, p)), { k, p }); };
  const propre = (s, n) => String(s == null ? "" : s).normalize("NFC")
    .replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
  const plat = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/’/g, "'");
  const morceaux = (s) => plat(s).split(/[^a-z0-9]+/).filter((x) => x.length > 2);

  function nouvelle(code) {
    return { code, phase: "salon", mode: "equipes", chrono: 0, manche: 0, victoires: { r: 0, b: 0 }, joueurs: [],
      mots: [], cle: [], reveles: [], premiere: null, tour: null, indice: null, nombre: 0, essais: 0, max: null,
      penalite: false, marques: {}, journal: [], gagnant: null, raison: null, depuis: 0 };
  }
  const joueur = (e, id) => e.joueurs.find((j) => j.id === id);
  const reste = (e, q) => e.cle.filter((c, i) => c === q && !e.reveles[i]).length;
  const enJeu = (e) => e.phase !== "salon" && e.phase !== "fin";

  // null si l'indice est permis, sinon la raison du refus
  function refusIndice(e, texte) {
    if (!texte) return { k: "Écris un indice." };
    if (!/^[\p{L}\p{N}]+([-'’][\p{L}\p{N}]+)*$/u.test(texte)) return { k: "L'indice doit être un seul mot." };
    const p = plat(texte);
    for (let i = 0; i < 25; i++) {
      if (e.reveles[i]) continue;
      if ([plat(e.mots[i]), ...morceaux(e.mots[i])].some((m) => m === p || m + "s" === p || m + "x" === p || m === p + "s" || m === p + "x"))
        return { k: "« {mot} » est encore sur la table : choisis un autre mot.", p: { mot: e.mots[i] } };
    }
    return null;
  }
  // Ressemblance douteuse : à l'équipe de juger
  function ressemble(e, texte) {
    const p = plat(texte);
    if (p.length < 4) return null;
    const i = e.mots.findIndex((m, k) => !e.reveles[k] && morceaux(m).some((x) => x.length > 3 && (x.includes(p) || p.includes(x))));
    return i < 0 ? null : e.mots[i];
  }
  const note = (e, l) => { e.journal.push(l); if (e.journal.length > 80) e.journal.shift(); };
  function fin(e, gagnant, raison) {
    e.phase = "fin"; e.gagnant = gagnant; e.raison = raison; e.marques = {}; e.penalite = false;
    e.victoires[gagnant]++;
    note(e, { t: "fin", e: gagnant });
  }
  function phase(e, p, t) { e.phase = p; e.depuis = t; e.marques = {}; }
  function finTour(e, t) {
    e.indice = null; e.max = null; e.essais = 0;
    if (e.mode === "duo") return phase(e, "adversaire", t);
    e.tour = autre(e.tour); phase(e, "indice", t);
  }
  function complet(e) {
    for (const q of ["r", "b"]) if (!reste(e, q)) { fin(e, q, "mots"); return true; }
    return false;
  }

  function verifierDepart(e) {
    for (const q of e.mode === "duo" ? ["r"] : ["r", "b"]) {
      if (!e.joueurs.some((j) => j.equipe === q && j.role === "gardien")) return q === "r" ? "Il manque un Gardien du Secret dans l'équipe rouge." : "Il manque un Gardien du Secret dans l'équipe verte.";
      if (!e.joueurs.some((j) => j.equipe === q && j.role === "devineur")) return q === "r" ? "Il manque quelqu'un pour deviner dans l'équipe rouge." : "Il manque quelqu'un pour deviner dans l'équipe verte.";
    }
    return null;
  }

  // qui : identifiant du joueur, ou null pour l'écran ; maitre : vrai pour l'appareil qui a créé la partie
  function agir(e, qui, a, maitre, t) {
    t = t || Date.now();
    const j = qui ? joueur(e, qui) : null;
    const gardien = j && j.role === "gardien", devineur = j && j.role === "devineur";
    const i = a.i;
    const carte = () => { if (!Number.isInteger(i) || i < 0 || i > 24 || e.reveles[i]) non("Cette carte n'est plus à jouer."); };
    const chef = () => { if (!maitre) non("Seul l'appareil qui a créé la partie peut faire ça."); };
    switch (a.t) {
      case "entrer": {
        const nom = propre(a.nom, 16);
        if (!nom) non("Écris ton prénom.");
        if (e.joueurs.some((x) => x.id !== qui && plat(x.nom) === plat(nom))) non("Ce prénom est déjà pris.");
        if (j) { j.nom = nom; return; }
        if (e.joueurs.length >= 30) non("La partie est complète.");
        e.joueurs.push({ id: qui, nom, equipe: null, role: "spectateur" });
        return;
      }
      case "placer": {
        if (!j) non("Rejoins d'abord la partie.");
        if (!["r", "b"].includes(a.equipe) || !["gardien", "devineur"].includes(a.role)) non("Place inconnue.");
        if (enJeu(e)) {
          // en pleine partie, on peut seulement venir deviner, et jamais après avoir vu les couleurs
          if (j.role !== "spectateur" || a.role !== "devineur" || j.vu === e.manche) non("Les places sont bloquées pendant la partie.");
        }
        if (e.mode === "duo" && a.equipe === "b") non("Dans ce mode, tout le monde joue avec les rouges.");
        if (a.role === "gardien" && e.joueurs.some((x) => x !== j && x.equipe === a.equipe && x.role === "gardien")) non("Cette équipe a déjà son Gardien du Secret.");
        j.equipe = a.equipe; j.role = a.role;
        return;
      }
      case "regler":
        chef(); if (enJeu(e)) non("Termine d'abord la partie.");
        if (["equipes", "duo"].includes(a.mode)) {
          e.mode = a.mode;
          if (a.mode === "duo") e.joueurs.forEach((x) => { if (x.equipe === "b") { x.equipe = null; x.role = "spectateur"; } });
        }
        if ([0, 60, 90, 120, 180].includes(a.chrono)) e.chrono = a.chrono;
        return;
      case "lancer": {
        chef(); if (enJeu(e)) non("Une partie est déjà en cours.");
        const manque = verifierDepart(e); if (manque) non(manque);
        const mots = (a.mots || []).map((m) => propre(m, 24));
        if (mots.length !== 25 || mots.some((m) => !m) || new Set(mots.map(plat)).size !== 25) non("Il faut 25 mots différents.");
        const r = a.hasard || C.sur;
        // en mode une seule équipe, les rouges commencent toujours
        const premiere = e.mode === "duo" ? "r" : e.premiere ? autre(e.premiere) : r() < 0.5 ? "r" : "b";
        Object.assign(e, { mots, cle: C.grille(premiere, r), reveles: Array(25).fill(false), premiere, tour: premiere,
          indice: null, nombre: 0, essais: 0, max: null, penalite: false, journal: [], gagnant: null, raison: null, manche: e.manche + 1 });
        e.joueurs.forEach((x) => { if (x.role === "gardien") x.vu = e.manche; });
        phase(e, "indice", t);
        return;
      }
      case "indice": {
        if (e.phase !== "indice" || !gardien || j.equipe !== e.tour) non("Ce n'est pas à toi de donner un indice.");
        const texte = propre(a.texte, 30), n = a.nombre;
        const refus = refusIndice(e, texte); if (refus) non(refus);
        if (!Number.isInteger(n) || n < ILLIMITE || n > 9) non("Choisis un nombre.");
        e.indice = texte; e.nombre = n; e.essais = 0; e.max = n > 0 ? n + 1 : null; e.penalite = false;
        note(e, { t: "indice", e: e.tour, n: j.nom, x: texte, k: n });
        phase(e, "devine", t);
        return;
      }
      case "marquer": {
        if (e.phase !== "devine" || !devineur || j.equipe !== e.tour) non("Ce n'est pas à toi de deviner.");
        carte();
        const deja = (e.marques[i] || []).includes(qui);
        Object.keys(e.marques).forEach((k) => { e.marques[k] = e.marques[k].filter((x) => x !== qui); if (!e.marques[k].length) delete e.marques[k]; });
        if (!deja) (e.marques[i] = e.marques[i] || []).push(qui);
        return;
      }
      case "reveler": {
        if (e.phase !== "devine" || !devineur || j.equipe !== e.tour) non("Ce n'est pas à toi de deviner.");
        carte();
        if (a.essais !== e.essais || a.manche !== e.manche) non("Quelqu'un de ton équipe a déjà retourné une carte.");
        const c = e.cle[i];
        e.reveles[i] = true; e.essais++; e.marques = {};
        note(e, { t: "mot", e: e.tour, n: j.nom, x: e.mots[i], c });
        if (c === "x") return fin(e, autre(e.tour), "noire");
        if (complet(e)) return;
        if (c !== e.tour || (e.max !== null && e.essais >= e.max)) finTour(e, t);
        return;
      }
      case "arreter":
        if (e.phase !== "devine" || !devineur || j.equipe !== e.tour) non("Ce n'est pas à toi de jouer.");
        if (!e.essais) non("Il faut retourner au moins une carte.");
        note(e, { t: "stop", e: e.tour, n: j.nom });
        finTour(e, t);
        return;
      case "contester":
        if (e.phase !== "devine" || e.mode === "duo" || !gardien || j.equipe === e.tour) non("Seul le Gardien du Secret adverse peut refuser un indice.");
        note(e, { t: "refus", e: j.equipe, n: j.nom, x: e.indice });
        finTour(e, t); e.penalite = true;
        return;
      case "couvrir": {
        const bonus = e.phase === "indice" && e.penalite && gardien && j.equipe === e.tour;
        const rival = e.phase === "adversaire" && gardien;
        if (!bonus && !rival) non("Tu ne peux pas couvrir de carte maintenant.");
        carte();
        const q = bonus ? e.tour : "b";
        if (e.cle[i] !== q) non(bonus ? "Choisis un mot de ton équipe." : "Choisis un mot vert.");
        e.reveles[i] = true; e.penalite = false;
        note(e, { t: "couvre", e: q, n: j.nom, x: e.mots[i], c: q });
        if (!complet(e) && rival) phase(e, "indice", t);
        return;
      }
      case "salon":
        chef(); e.phase = "salon"; e.marques = {}; return;
      case "remplacer": { // un téléphone est tombé en panne : sa place passe à quelqu'un d'autre
        chef();
        const x = joueur(e, a.id), y = joueur(e, a.par);
        if (!x || !y || x === y || x.role !== "gardien") non("Remplacement impossible.");
        if (enJeu(e) && y.role === "gardien") non("Cette personne est déjà Gardien du Secret.");
        y.equipe = x.equipe; y.role = "gardien"; if (enJeu(e)) y.vu = e.manche;
        x.equipe = null; x.role = "spectateur";
        return;
      }
      case "retirer":
        chef(); e.joueurs = e.joueurs.filter((x) => x.id !== a.id);
        Object.keys(e.marques).forEach((k) => { e.marques[k] = e.marques[k].filter((x) => x !== a.id); if (!e.marques[k].length) delete e.marques[k]; });
        return;
      default: non("Action inconnue.");
    }
  }

  function vue(e) {
    const v = JSON.parse(JSON.stringify(e));
    const montre = e.phase === "fin";
    v.couleurs = e.cle.map((c, i) => (e.reveles[i] || montre ? c : null));
    v.restes = { r: reste(e, "r"), b: reste(e, "b") };
    delete v.cle;
    return v;
  }
  racine.CN_MOTEUR = { nouvelle, agir, vue, refusIndice, ressemble, verifierDepart, autre, enJeu, plat, ILLIMITE };
})(typeof window === "undefined" ? globalThis : window);

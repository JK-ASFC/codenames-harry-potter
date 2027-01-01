/* Petits outils partagés : dessins, cartes et tirage des mots. */
(function () {
  "use strict";
  const T = window.CN_T;
  const DESSINS = { // flamme, serpent, parapluie, crâne : la couleur n'est jamais le seul repère
    r: '<path d="M12.5 2c1 4-4.500 6-4.500 11 0 1 .4 2 1 2.600C8.500 12.500 11 11.500 11.500 9c2 1.500 2.700 3.500 2.300 5.500.9-.5 1.400-1.400 1.500-2.500 1.700 1.700 2.200 5-.1 7.300-1 1-2.200 1.700-3.700 1.700-4 0-7-2.800-7-6.800C4.500 8.500 10.500 7 12.500 2z"/>',
    b: '<path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M4 20.500c3.500 1.500 14 1.500 14-2.500 0-4.500-11-2.500-11-7C7 8 11 7.500 14 7.300"/><path d="M12.500 7.400c0-2.600 2-4.400 4.600-4.400 2.300 0 4.400 1.700 4.400 3.500 0 2-2 3.700-4.600 3.700-2.500 0-4.400-1-4.400-2.800zM17.300 5a.9.9 0 1 0 0 1.800.9.9 0 0 0 0-1.800z" fill-rule="evenodd"/><path fill="none" stroke="currentColor" d="M21 7.500l2 1.300m-2-1.300 1.300 2.300"/>',
    n: '<path d="M12 2a10 10 0 0 0-10 10c1.700-1.500 3.400-1.500 5 0 1.200-1.400 2.600-1.900 4-1.600V18.500a1.500 1.500 0 0 1-3 0H6a3.500 3.500 0 0 0 7 0V10.400c1.400-.3 2.800.2 4 1.600 1.600-1.500 3.300-1.500 5 0A10 10 0 0 0 12 2z"/>',
    x: '<path fill-rule="evenodd" d="M12 2c-5 0-9 3.500-9 8.300 0 3 1.500 5.200 4 6.500V21h2.200v-2.500h1.600V21h2.400v-2.500h1.600V21H17v-4.200c2.500-1.300 4-3.500 4-6.500C21 5.500 17 2 12 2zM8.300 9a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400zm7.400 0a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400zM12 13.500l1.200 2.300h-2.400z"/>'
  };
  const dessin = (c) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${DESSINS[c]}</svg>`;
  const NOMS = { r: T("rouge"), b: T("vert"), n: T("Moldu"), x: T("carte noire") };
  const COUPES = { Chocogrenouille: "Choco\u00adgrenouille", Impardonnable: "Impar\u00addonnable", Expelliarmus: "Expelli\u00adarmus", Sectumsempra: "Sectum\u00adsempra", Transfiguration: "Trans\u00adfiguration", Unforgivable: "Unfor\u00adgivable" };
  const couper = (m) => m.split(" ").map((x) => COUPES[x] || x).join(" ");
  const longueur = (m) => Math.min(15, Math.max(6, ...couper(m).split(/[ \u00ad-]/).map((x) => x.length)));
  const el = (balise, props, ...enfants) => {
    const n = document.createElement(balise);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "class") n.className = v;
      else if (k === "html") n.innerHTML = v; // seulement pour les dessins ci-dessus et les QR codes
      else n.setAttribute(k, v === true ? "" : v);
    });
    enfants.flat().forEach((x) => { if (x != null && x !== false) n.append(x); });
    return n;
  };
  // o : couleur, vue (retournée), secret (vue du Gardien), visee, qui, clic
  function carte(mot, o = {}) {
    const etat = o.vue ? ", " + NOMS[o.couleur] + ", " + T("retournée") : o.couleur ? ", " + NOMS[o.couleur] : "";
    const b = el("button", { type: "button", class: ["carte", o.couleur && "c" + o.couleur, o.vue && "vue", o.secret && !o.vue && "secret", o.visee && "visee"].filter(Boolean).join(" "),
      "aria-label": mot + etat + (o.qui ? ", " + T("montré par {nom}", { nom: o.qui }) : ""), disabled: !o.clic, onclick: o.clic },
      el("span", { class: "mot", lang: langueMots }, couper(mot)));
    b.style.setProperty("--l", longueur(mot));
    if (o.couleur) b.insertAdjacentHTML("beforeend", dessin(o.couleur));
    if (o.qui) b.append(el("span", { class: "qui" }, o.qui));
    return b;
  }
  /* Mots personnels, gardés dans ce navigateur :
     ajouts = [{ mot, fan }], modifs = { "mot d'origine": { mot, fan } ou null s'il est retiré } */
  const lire = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const plat = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/’/g, "'");
  const nettoyer = (s) => String(s == null ? "" : s).normalize("NFC").replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>*]/g, " ").replace(/\s+/g, " ").trim();
  const valable = (m) => m.length > 0 && m.length <= 24 && /[\p{L}\p{N}]/u.test(m);
  // La langue des mots se choisit à part de celle du site ; chacune a sa liste personnelle
  const LANGUES = { fr: "Français", en: "English" };
  let langueMots = lire("cnhp.langue-mots", window.CN_LANGUE), BASE = [];
  if (!Object.hasOwn(LANGUES, langueMots)) langueMots = "fr";
  const cle = (k) => k + (langueMots === "fr" ? "" : "." + langueMots);
  // Relit une liste personnelle (navigateur ou fichier) sans jamais lui faire confiance
  function verifier(p) {
    const r = { ajouts: [], modifs: {} };
    if (!p || typeof p !== "object") return r;
    const un = (x) => { const mot = x && typeof x === "object" ? nettoyer(x.mot) : ""; return valable(mot) ? { mot, fan: !!x.fan } : undefined; };
    const m = p.modifs && typeof p.modifs === "object" ? p.modifs : {};
    BASE.forEach((b) => { if (!Object.hasOwn(m, b.mot)) return; const v = m[b.mot] === null ? null : un(m[b.mot]); if (v !== undefined) r.modifs[b.mot] = v; });
    (Array.isArray(p.ajouts) ? p.ajouts : []).slice(0, 1000).forEach((x) => { const v = un(x); if (v) r.ajouts.push(v); });
    return r;
  }
  function composer(p) {
    const vus = new Set(), l = [];
    const mettre = (x) => { const k = plat(x.mot); if (!vus.has(k)) { vus.add(k); l.push(x); } };
    p.ajouts.forEach((x) => mettre({ ...x, famille: "Mes mots", ajout: true }));
    BASE.forEach((b) => { const m = Object.hasOwn(p.modifs, b.mot) ? p.modifs[b.mot] : b; if (m) mettre({ mot: m.mot, fan: m.fan, famille: b.famille, origine: b.mot }); });
    return l;
  }
  let perso;
  function relire() { BASE = (window.CN_LISTES || {})[langueMots] || []; perso = verifier(lire(cle("cnhp.perso"), null)); window.CN_MOTS = composer(perso); }
  relire();
  function changerLangue(l) { langueMots = l; garder("cnhp.langue-mots", l); relire(); }
  // Petits boutons « un seul choix »
  const choix = (boite, options, valeur, f) => boite.replaceChildren(...options.map(([k, t]) => el("button", { type: "button", "aria-pressed": String(k === valeur), onclick: () => f(k) }, t)));
  const choixLangue = (boite, apres) => choix(boite, Object.entries(LANGUES), langueMots, (l) => { changerLangue(l); apres(); });
  // Enregistre si la liste reste jouable ; renvoie la raison sinon
  function enregistrer(p) {
    p = verifier(p); const l = composer(p);
    if (l.filter((m) => !m.fan).length < 25) return "Il faut garder au moins 25 mots « pour tous ».";
    if (!garder(cle("cnhp.perso"), p)) return "Ce navigateur refuse d'enregistrer. Quitte la navigation privée puis réessaie.";
    perso = p; window.CN_MOTS = l; return null;
  }
  // changement fait dans un autre onglet
  window.addEventListener("storage", (e) => { if (e.key === cle("cnhp.perso")) relire(); });
  // Tire 25 mots en évitant ceux des dernières parties de cet appareil
  function tirer(fans, n = 25) {
    const tous = window.CN_MOTS.filter((m) => fans || !m.fan).map((m) => m.mot);
    let vus = []; try { vus = JSON.parse(localStorage.getItem(cle("cnhp.vus"))) || []; } catch (e) { /* rien */ }
    let libres = tous.filter((m) => !vus.includes(m));
    if (libres.length < n) { vus = []; libres = tous; }
    const t = window.CN_CLE.melange(libres, window.CN_CLE.sur).slice(0, n);
    try { localStorage.setItem(cle("cnhp.vus"), JSON.stringify(vus.concat(t))); } catch (e) { /* rien */ }
    return t;
  }
  window.CN_UI = { dessin, NOMS, el, carte, couper, longueur, tirer, lire, garder, plat, nettoyer, valable, enregistrer, choix, choixLangue, base: () => BASE, langueMots: () => langueMots, changerLangue, mesMots: () => JSON.parse(JSON.stringify(perso)) };
})();

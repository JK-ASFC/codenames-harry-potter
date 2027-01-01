/* Petits outils partagés : dessins, cartes et tirage des mots. */
(function () {
  "use strict";
  const DESSINS = { // flamme, plume, parapluie, crâne : la couleur n'est jamais le seul repère
    r: '<path d="M12.5 2c1 4-4.500 6-4.500 11 0 1 .4 2 1 2.600C8.500 12.500 11 11.500 11.500 9c2 1.500 2.700 3.500 2.300 5.500.9-.5 1.400-1.400 1.500-2.500 1.700 1.700 2.200 5-.1 7.300-1 1-2.200 1.700-3.700 1.700-4 0-7-2.800-7-6.800C4.500 8.500 10.500 7 12.500 2z"/>',
    b: '<path d="M21 2C12 2.500 6 7 5.500 14.500L3 21l1.500.6 2-4.600C14 17.500 20 12 21 2zM8 14.800c2-4 4.800-6.800 8.500-8.800-2.700 2.800-5.300 5.700-7.300 8.900z"/>',
    n: '<path d="M12 2a10 10 0 0 0-10 10c1.700-1.500 3.400-1.500 5 0 1.200-1.400 2.600-1.900 4-1.600V18.500a1.500 1.500 0 0 1-3 0H6a3.500 3.500 0 0 0 7 0V10.400c1.400-.3 2.800.2 4 1.600 1.600-1.500 3.300-1.500 5 0A10 10 0 0 0 12 2z"/>',
    x: '<path fill-rule="evenodd" d="M12 2c-5 0-9 3.500-9 8.300 0 3 1.500 5.200 4 6.500V21h2.200v-2.500h1.600V21h2.400v-2.500h1.600V21H17v-4.200c2.500-1.300 4-3.500 4-6.500C21 5.500 17 2 12 2zM8.300 9a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400zm7.400 0a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400zM12 13.500l1.200 2.300h-2.400z"/>'
  };
  const dessin = (c) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${DESSINS[c]}</svg>`;
  const NOMS = { r: "rouge", b: "bleu", n: "Moldu", x: "carte noire" };
  const COUPES = { Chocogrenouille: "Choco\u00adgrenouille", Impardonnable: "Impar\u00addonnable", Expelliarmus: "Expelli\u00adarmus", Sectumsempra: "Sectum\u00adsempra" };
  const couper = (m) => m.split(" ").map((x) => COUPES[x] || x).join(" ");
  const longueur = (m) => Math.max(6, ...couper(m).split(/[ \u00ad-]/).map((x) => x.length));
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
    const etat = o.vue ? ", " + NOMS[o.couleur] + ", retournée" : o.couleur ? ", " + NOMS[o.couleur] : "";
    const b = el("button", { type: "button", class: ["carte", o.couleur && "c" + o.couleur, o.vue && "vue", o.secret && !o.vue && "secret", o.visee && "visee"].filter(Boolean).join(" "),
      "aria-label": mot + etat + (o.qui ? ", montré par " + o.qui : ""), disabled: !o.clic, onclick: o.clic },
      el("span", { class: "mot", lang: "fr" }, couper(mot)));
    b.style.setProperty("--l", longueur(mot));
    if (o.couleur) b.insertAdjacentHTML("beforeend", dessin(o.couleur));
    if (o.qui) b.append(el("span", { class: "qui" }, o.qui));
    return b;
  }
  // Tire 25 mots en évitant ceux des dernières parties de cet appareil
  function tirer(fans, n = 25) {
    const tous = window.CN_MOTS.filter((m) => fans || !m.fan).map((m) => m.mot);
    let vus = []; try { vus = JSON.parse(localStorage.getItem("cnhp.vus")) || []; } catch (e) { /* rien */ }
    let libres = tous.filter((m) => !vus.includes(m));
    if (libres.length < n) { vus = []; libres = tous; }
    const t = window.CN_CLE.melange(libres, window.CN_CLE.sur).slice(0, n);
    try { localStorage.setItem("cnhp.vus", JSON.stringify(vus.concat(t))); } catch (e) { /* rien */ }
    return t;
  }
  const lire = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* rien */ } };
  window.CN_UI = { dessin, NOMS, el, carte, couper, longueur, tirer, lire, garder };
})();

/* Décor et effets, tous dessinés ici : ciel étoilé, château, bougies, hibou, balle ailée, étincelles.
   Deux toiles : le décor derrière la page, les effets par-dessus (jamais cliquables).
   CN_MAGIE.carte(couleur, élément), .indice(élément), .victoire(couleur) */
(function () {
  "use strict";
  const T = window.CN_T, lire = () => { try { return localStorage.getItem("cnhp.animations"); } catch (e) { return null; } };
  const doux = matchMedia("(prefers-reduced-motion: reduce)");
  let calme = lire() ? lire() === "non" : doux.matches;
  const TAU = Math.PI * 2, H = (a, b) => a + Math.random() * (b - a);
  const accueil = document.body.classList.contains("accueil");
  document.documentElement.classList.toggle("calme", calme);

  const toile = (id) => { const c = document.createElement("canvas"); c.id = id; c.setAttribute("aria-hidden", "true"); document.body.prepend(c); return c; };
  const fond = toile("decor"), dessus = toile("effets"), F = fond.getContext("2d"), E = dessus.getContext("2d");
  let W = 0, Ht = 0, dpr = 1, chateau = null, fenetres = [], etoiles = [], bougies = [], volant = null, balle = null, filante = null, prochain = 4;

  /* ---------- Lueur pré-dessinée ---------- */
  const lueur = (r, v, b) => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, `rgba(${r},${v},${b},.9)`); g.addColorStop(0.25, `rgba(${r},${v},${b},.32)`); g.addColorStop(1, `rgba(${r},${v},${b},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; };
  const OR = lueur(255, 190, 90), LUNE = lueur(190, 205, 255);

  /* ---------- Château ---------- */
  function batir() {
    const h = Ht * (accueil ? 0.62 : 0.46), u = Math.min(W, 1500) / 100, dx = W > 900 ? W - 100 * u : (W - 100 * u) / 2;
    chateau = document.createElement("canvas"); chateau.width = W * dpr; chateau.height = h * dpr; chateau.h = h; fenetres = [];
    const c = chateau.getContext("2d"); c.scale(dpr, dpr);
    const k = h / 100, X = (x) => dx + x * u, colline = (x) => h - k * (16 + 20 * Math.exp(-(((x - 62) / 30) ** 2)) + 3 * Math.sin(x / 7));
    // montagnes lointaines
    c.fillStyle = "#1c1d4d"; c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= W; x += 12) c.lineTo(x, h - k * (26 + 11 * Math.sin(x / 170 + 1) + 6 * Math.sin(x / 61) + 2 * Math.sin(x / 19)));
    c.lineTo(W, h); c.fill();
    const degrade = c.createLinearGradient(0, 0, 0, h); degrade.addColorStop(0, "#151238"); degrade.addColorStop(1, "#080819");
    c.fillStyle = degrade;
    const fenetre = (x, y, l) => fenetres.push({ x, y, l, p: H(0, TAU), v: H(0.4, 2.2), on: Math.random() < 0.8 });
    // tour : centre, largeur, hauteur (unités), toit
    const tour = (x, l, ht, toit, n) => {
      const g = X(x - l / 2), w = l * u, base = colline(x) + 6 * k, haut = base - ht * k, t = toit * k;
      c.fillRect(g, haut, w, base - haut);
      c.fillRect(g - w * 0.1, haut, w * 1.2, 1.7 * k); // couronne
      c.beginPath(); c.moveTo(g - w * 0.17, haut + 0.3 * k); c.quadraticCurveTo(X(x) - w * 0.1, haut - t * 0.45, X(x), haut - t); c.quadraticCurveTo(X(x) + w * 0.1, haut - t * 0.45, g + w * 1.17, haut + 0.3 * k); c.fill();
      c.fillRect(X(x) - 0.5, haut - t - 2.5 * k, 1, 3 * k); // flèche
      for (let i = 0; i < n; i++) fenetre(X(x) + (i % 2 ? 0.18 : -0.18) * w, haut + (4 + i * 6) * k, Math.max(1.6, w * 0.11));
    };
    const mur = (a, b, ht, creneaux) => { const base = Math.max(colline(a), colline(b)) + 8 * k, y = base - ht * k; c.fillRect(X(a), y, (b - a) * u, base - y);
      if (creneaux) for (let x = a; x < b; x += 1.3) c.fillRect(X(x), y - 1.3 * k, 0.7 * u, 1.4 * k); };
    c.beginPath(); c.moveTo(0, h); for (let x = -dx / u; x <= 101; x += 1) c.lineTo(X(x), colline(x)); c.lineTo(W, h); c.fill();
    mur(38, 52, 24, true); mur(50, 74, 31, true); mur(73, 90, 22, true);
    // grande salle : toit pointu et hautes fenêtres
    c.beginPath(); c.moveTo(X(50), colline(56) - 22 * k); c.lineTo(X(53), colline(56) - 37 * k); c.lineTo(X(65), colline(56) - 37 * k); c.lineTo(X(68), colline(56) - 22 * k); c.fill();
    for (let i = 0; i < 6; i++) fenetre(X(53 + i * 2.2), colline(56) - 15 * k, Math.max(2, 0.55 * u));
    [[36, 4, 36, 15, 3], [43, 3, 44, 15, 3], [50, 4.5, 52, 19, 4], [59, 2.4, 50, 15, 1], [68, 5.5, 64, 23, 5], [74, 3, 48, 15, 3], [80, 4.2, 42, 17, 3], [89, 3.6, 31, 14, 2]].forEach((t) => tour(...t));
    // pont
    c.fillRect(X(12), colline(36) - 1 * k, 24 * u, 1.8 * k);
    for (let x = 13; x < 36; x += 3.6) { c.fillRect(X(x), colline(36), 0.7 * u, 40 * k); }
  }
  function mesurer() {
    const w = innerWidth, h = innerHeight;
    if (w === W && Math.abs(h - Ht) < 120 && chateau) return; // la barre du navigateur mobile change la hauteur : on ne redessine pas
    W = w; Ht = h; dpr = Math.min(devicePixelRatio || 1, W < 700 ? 1.5 : 1.25);
    fond.width = W * dpr; fond.height = Ht * dpr; dessus.width = W * dpr; dessus.height = Ht * dpr;
    etoiles = Array.from({ length: Math.min(170, Math.round(W * Ht / 6500)) }, () => ({ x: Math.random() * W, y: Math.random() * Ht * 0.75, r: H(0.4, 1.5), p: H(0, TAU), v: H(0.4, 2) }));
    const n = W < 700 ? 7 : 17, place = (x) => (accueil || W < 900 ? x : x < 0.5 ? x * 0.28 : 1 - (1 - x) * 0.28); // en jeu, sur les côtés
    bougies = Array.from({ length: n }, (_, i) => { const z = H(0.55, 1.15); const x = place((i + H(0.15, 0.85)) / n), titre = accueil && W >= 860 && x > 0.1 && x < 0.48; return { x: x * W, y: H(0.07, titre ? 0.17 : accueil ? 0.5 : 0.7) * Ht, z, p: H(0, TAU), v: H(0.35, 0.8), l: H(16, 30) * z }; }).sort((a, b) => a.z - b.z);
    batir(); peindre(0);
  }

  /* ---------- Une image du décor ---------- */
  let temps = 0;
  function aile(c, sens, bat) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sens * 14, -16 * bat - 4, sens * 32, -10 * bat); c.quadraticCurveTo(sens * 20, 0, sens * 12, 5); c.quadraticCurveTo(sens * 5, 7, 0, 4); c.fill(); }
  function peindre(dt) {
    temps += dt; const t = temps;
    F.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ciel = F.createLinearGradient(0, 0, 0, Ht); ciel.addColorStop(0, "#090b27"); ciel.addColorStop(0.45, "#1d1a52"); ciel.addColorStop(0.78, "#54306a"); ciel.addColorStop(1, "#a0565a");
    F.fillStyle = ciel; F.fillRect(0, 0, W, Ht);
    F.fillStyle = "#fff";
    etoiles.forEach((s) => { F.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(s.p + t * s.v)); F.beginPath(); F.arc(s.x, s.y, s.r, 0, TAU); F.fill(); });
    F.globalAlpha = 1;
    const lx = W * (accueil && W > 900 ? 0.52 : 0.94), ly = Ht * (W > 900 ? 0.19 : 0.13), lr = Math.min(W, Ht) * (accueil || W < 900 ? 0.065 : 0.05);
    F.drawImage(LUNE, lx - lr * 5, ly - lr * 5, lr * 10, lr * 10);
    F.fillStyle = "#f4efda"; F.beginPath(); F.arc(lx, ly, lr, 0, TAU); F.fill();
    F.fillStyle = "#ddd5bd"; [[-0.3, -0.2, 0.2], [0.25, 0.3, 0.26], [0.35, -0.35, 0.12]].forEach(([a, b, r]) => { F.beginPath(); F.arc(lx + a * lr, ly + b * lr, r * lr, 0, TAU); F.fill(); });
    if (filante) { const f = filante, a = Math.max(0, 1 - f.t / 0.9); F.strokeStyle = `rgba(255,255,255,${a})`; F.lineWidth = 2; F.beginPath(); F.moveTo(f.x, f.y); F.lineTo(f.x - 90, f.y - 34); F.stroke(); f.x += 780 * dt; f.y += 295 * dt; if ((f.t += dt) > 0.9) filante = null; }
    const cy = Ht - chateau.h; F.drawImage(chateau, 0, cy, W, chateau.h);
    fenetres.forEach((f) => { if (!f.on) return; F.globalAlpha = 0.72 + 0.28 * Math.sin(f.p + t * f.v); F.fillStyle = "#ffcf6e"; F.beginPath(); F.roundRect(f.x - f.l / 2, cy + f.y, f.l, f.l * 2.1, [f.l / 2, f.l / 2, 0, 0]); F.fill(); });
    F.globalAlpha = 1;
    if (W < 700) F.globalAlpha = 0.5; // derrière le texte, sur téléphone
    bougies.forEach((b) => {
      const y = b.y + Math.sin(b.p + t * b.v) * 9 * b.z, x = b.x + Math.sin(b.p * 2 + t * b.v * 0.6) * 4, w = 6.5 * b.z, v = 0.85 + 0.15 * Math.sin(t * 11 + b.p * 7) * Math.sin(t * 7.3 + b.p), g = 92 * b.z * v;
      F.drawImage(OR, x - g, y - 8 - g, g * 2, g * 2);
      const cire = F.createLinearGradient(0, y, 0, y + b.l); cire.addColorStop(0, "#fff0c9"); cire.addColorStop(1, "#b99f73"); F.fillStyle = cire;
      F.beginPath(); F.roundRect(x - w / 2, y, w, b.l, 2); F.fill();
      F.fillStyle = "#ffb43d"; F.beginPath(); F.moveTo(x, y - 15 * b.z * v); F.quadraticCurveTo(x + 5 * b.z, y - 4, x, y); F.quadraticCurveTo(x - 5 * b.z, y - 4, x, y - 15 * b.z * v); F.fill();
      F.fillStyle = "#fffbe2"; F.beginPath(); F.ellipse(x, y - 4 * b.z, 1.5 * b.z, 3.4 * b.z, 0, 0, TAU); F.fill();
    });
    F.globalAlpha = 1;
    if (volant) { // hibou qui porte une lettre
      const o = volant, bat = Math.sin(t * 9); o.x += o.s * 95 * dt; const y = o.y + Math.sin(t * 1.4) * 16;
      F.save(); F.translate(o.x, y); F.scale(o.s * o.z, o.z); F.fillStyle = "#e9dcc4"; aile(F, 1, bat); aile(F, -1, bat);
      F.fillStyle = "#cdb995"; F.beginPath(); F.ellipse(0, 3, 7, 11, 0, 0, TAU); F.fill(); F.fillStyle = "#f2e8d5"; F.beginPath(); F.arc(2, -8, 7, 0, TAU); F.fill();
      F.fillStyle = "#1a1420"; F.beginPath(); F.arc(4.5, -9, 1.5, 0, TAU); F.arc(0, -9, 1.5, 0, TAU); F.fill(); F.fillStyle = "#e3a23c"; F.fillRect(2, -7, 2, 3);
      F.fillStyle = "#fff6df"; F.fillRect(-7, 15, 14, 9); F.fillStyle = "#b02a22"; F.beginPath(); F.arc(0, 19.500, 2, 0, TAU); F.fill(); F.restore();
      if (o.x < -80 || o.x > W + 80) volant = null;
    }
    if (balle) { // petite balle ailée
      const b = balle; b.t += dt; const x = b.x + Math.sin(b.t * 1.7) * W * 0.2 + Math.sin(b.t * 4.1) * 40, y = b.y + Math.sin(b.t * 2.3) * Ht * 0.14, a = Math.min(1, b.t, 9 - b.t);
      if (a <= 0) balle = null; else { F.save(); F.globalAlpha = a; F.drawImage(OR, x - 34, y - 34, 68, 68); F.translate(x, y); F.scale(0.55, 0.55); F.fillStyle = "#fff3cf"; const bat = Math.sin(b.t * 45); aile(F, 1, bat); aile(F, -1, bat); F.fillStyle = "#e6ad36"; F.beginPath(); F.arc(0, 0, 9, 0, TAU); F.fill(); F.fillStyle = "#fff2b8"; F.beginPath(); F.arc(-3, -3, 2.6, 0, TAU); F.fill(); F.restore(); }
    }
    if (dt && (prochain -= dt) < 0) {
      prochain = H(5, 10); const d = Math.random();
      if (d < 0.45 && !volant) { const s = Math.random() < 0.5 ? 1 : -1; volant = { s, x: s > 0 ? -70 : W + 70, y: H(0.12, 0.4) * Ht, z: W < 700 ? 0.8 : 1.15 }; }
      else if (d < 0.75 && !balle) balle = { t: 0, x: W * H(0.3, 0.7), y: Ht * H(0.25, 0.5) };
      else filante = { t: 0, x: H(0.05, 0.6) * W, y: H(0.03, 0.2) * Ht };
    }
  }

  /* ---------- Étincelles et effets ---------- */
  let grains = [], eclairs = [], fusees = [];
  const TEINTES = { r: ["#ff5a36", "#ffb13d", "#ffe08a"], b: ["#4fd07f", "#d9e6df", "#1f9a52"], n: ["#e8dcc2", "#b9ab8e", "#8d8269"], x: ["#a875ff", "#eadcff", "#6a35d6"], or: ["#ffe9a8", "#ffc94d", "#fff8de"] };
  const grain = (x, y, c, o) => { if (grains.length < 700) grains.push({ x, y, vx: 0, vy: 0, g: 0, f: 0.98, r: 2, t: 0, d: 1, genre: "etoile", a: H(0, TAU), va: H(-4, 4), c: TEINTES[c][Math.floor(Math.random() * 3)], ...o }); };
  function gerbe(x, y, c, n, v, o) { for (let i = 0; i < n; i++) { const a = H(0, TAU), q = H(0.2, 1) * v; grain(x, y, c, { vx: Math.cos(a) * q, vy: Math.sin(a) * q, g: 130, r: H(1.5, 4), d: H(0.5, 1.2), ...(o ? o() : {}) }); } }
  const centre = (n) => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, g: r.left, s: r.top }; };
  function image(dt) {
    E.setTransform(dpr, 0, 0, dpr, 0, 0); E.clearRect(0, 0, W, Ht);
    fusees = fusees.filter((f) => { if ((f.t -= dt) > 0) return true; gerbe(f.x, f.y, f.c, 46, 330); gerbe(f.x, f.y, "or", 18, 200); return false; });
    eclairs = eclairs.filter((l) => { l.t += dt; E.globalAlpha = Math.max(0, 1 - l.t / 0.55); E.lineJoin = "round"; [[11, "rgba(150,90,255,.4)"], [4, "#c9a8ff"], [1.500, "#fff"]].forEach(([w, c]) => { E.lineWidth = w; E.strokeStyle = c; E.beginPath(); l.p.forEach(([x, y], i) => (i ? E.lineTo(x, y) : E.moveTo(x, y))); E.stroke(); }); return l.t < 0.55; });
    grains = grains.filter((p) => {
      p.t += dt; if (p.t > p.d) return false; if (p.t < 0) return true;
      const k = p.t / p.d, f = Math.pow(p.f, dt * 60); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
      E.globalAlpha = (1 - k) * (p.genre === "fumee" ? 0.42 : 1); E.fillStyle = p.c;
      if (p.genre === "fumee") { E.beginPath(); E.arc(p.x, p.y, p.r * (1 + 2.2 * k), 0, TAU); E.fill(); }
      else if (p.genre === "serpent") { E.save(); E.translate(p.x, p.y); E.strokeStyle = p.c; E.lineWidth = p.r * 0.9; E.lineCap = "round"; E.beginPath(); for (let i = 0; i <= 12; i++) { const q = (i - 6) * p.r * 0.75; E.lineTo(Math.sin(p.a * 2 + i * 0.8) * p.r * 1.3, q); } E.stroke(); E.restore(); }
      else { const r = p.r * (1 - k * 0.5); E.save(); E.translate(p.x, p.y); E.rotate(p.a); E.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.35 : r * 1.7, a = i * Math.PI / 4; E.lineTo(Math.cos(a) * q, Math.sin(a) * q); } E.fill(); E.restore(); }
      return true;
    });
    E.globalAlpha = 1;
  }

  const api = {
    get calme() { return calme; },
    carte(c, n) { // à l'instant où une carte se retourne
      if (calme || !n) return; const o = centre(n); if (o.y < -50 || o.y > Ht + 50) return;
      if (c === "r") for (let i = 0; i < 46; i++) grain(o.g + H(0, o.w), o.s + o.h * H(0.5, 1), "r", { vx: H(-40, 40), vy: H(-260, -60), g: -60, r: H(1.5, 4), d: H(0.5, 1.3), t: -H(0.1, 0.4) });
      if (c === "b") { gerbe(o.x, o.y, "b", 22, 220); for (let i = 0; i < 12; i++) grain(o.x + H(-o.w, o.w) / 2, o.y, "b", { vx: H(-70, 70), vy: H(-190, -60), g: 190, r: H(2.500, 4.500), d: H(1.2, 2), genre: "serpent", va: H(2, 5) }); }
      if (c === "n") for (let i = 0; i < 18; i++) grain(o.x + H(-o.w, o.w) * 0.35, o.y + H(-o.h, o.h) * 0.3, "n", { vx: H(-45, 45), vy: H(-60, -8), r: H(7, 17), d: H(0.7, 1.4), genre: "fumee" });
      if (c === "x") {
        for (let j = 0; j < 3; j++) { const p = []; let x = o.x + H(-160, 160); for (let i = 0; i <= 12; i++) p.push([x + (o.x - x) * (i / 12) + (i && i < 12 ? H(-26, 26) : 0), o.y * (i / 12)]); eclairs.push({ p, t: -j * 0.07 }); }
        gerbe(o.x, o.y, "x", 90, 480, () => ({ d: H(0.7, 1.800) })); for (let i = 0; i < 14; i++) grain(o.x + H(-o.w, o.w) / 2, o.y, "x", { vy: H(-90, -20), vx: H(-30, 30), r: H(12, 24), d: H(1, 2), genre: "fumee" });
        const v = document.createElement("div"); v.className = "voile"; document.body.append(v); setTimeout(() => v.remove(), 1400);
      }
    },
    indice(n) { if (calme || !n) return; const o = centre(n); for (let i = 0; i < 46; i++) { const k = i / 46; grain(o.g + o.w * k, o.y + H(-o.h, o.h) * 0.3, "or", { vx: H(-15, 50), vy: H(-50, 30), g: 70, r: H(1.2, 3.2), d: H(0.5, 1.1), t: -k * 0.9 }); } },
    victoire(c) { if (calme) return; for (let i = 0; i < 13; i++) fusees.push({ t: 0.25 + i * 0.38, x: W * H(0.12, 0.88), y: Ht * H(0.12, 0.5), c: i % 3 ? c : "or" }); }
  };
  window.CN_MAGIE = api;

  /* ---------- Baguette : étincelles sous la souris et au toucher ---------- */
  let der = 0;
  addEventListener("pointermove", (e) => { if (calme || e.pointerType !== "mouse" || e.timeStamp - der < 28) return; der = e.timeStamp; grain(e.clientX, e.clientY, "or", { vx: H(-22, 22), vy: H(-5, 35), g: 60, r: H(0.8, 2.3), d: H(0.35, 0.8) }); }, { passive: true });
  addEventListener("pointerdown", (e) => { if (!calme && e.target.closest("button:not(:disabled),a")) gerbe(e.clientX, e.clientY, "or", 14, 150); }, { passive: true });

  /* ---------- Boucle : 30 images par seconde pour le décor, arrêt quand la page est cachée ---------- */
  let avant = 0, reste = 0, actif = false, sale = false;
  function boucle(n) {
    if (calme || document.hidden) { actif = false; return; }
    const dt = Math.min(0.1, (n - avant) / 1000 || 0); avant = n; reste += dt;
    if (reste > 0.032) { peindre(reste); reste = 0; }
    if (grains.length || eclairs.length || fusees.length) { image(dt); sale = true; } else if (sale) { image(0); sale = false; }
    requestAnimationFrame(boucle);
  }
  const partir = () => { if (!actif && !calme && !document.hidden) { actif = true; avant = performance.now(); requestAnimationFrame(boucle); } };
  document.addEventListener("visibilitychange", partir);
  addEventListener("resize", mesurer); mesurer(); partir();

  const b = document.createElement("button"); b.type = "button"; b.className = "sobre petit"; b.id = "animations";
  const nommer = () => { b.textContent = T(calme ? "Activer les animations" : "Couper les animations"); };
  b.onclick = () => { calme = !calme; try { localStorage.setItem("cnhp.animations", calme ? "non" : "oui"); } catch (e) { /* rien */ }
    document.documentElement.classList.toggle("calme", calme); grains = []; eclairs = []; fusees = []; E.clearRect(0, 0, W, Ht); nommer(); partir(); };
  nommer(); document.querySelector("footer").append(b);
})();

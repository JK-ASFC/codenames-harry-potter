/* Partie en ligne. L'appareil qui crée la partie (« maître ») garde l'état complet et fait appliquer les règles.
   - maître vers tous : l'état public, signé ; la clé des couleurs y est jointe chiffrée, une fois par Gardien du Secret.
   - joueur vers maître : ses actions, chiffrées, numérotées, renvoyées tant que le maître ne les a pas confirmées. */
(function () {
  "use strict";
  const N = window.CN_NET, M = window.CN_MOTEUR, { lire, garder } = window.CN_UI;
  const LETTRES = "ABCDEFGHJKLMNPRSTUVWXYZ";
  const idDe = (pub) => pub.x.slice(0, 20);
  const codeNeuf = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (x) => LETTRES[x % LETTRES.length]).join("");

  async function ouvrir({ code, creer, empreinte, change }) {
    const cles = await N.keys();
    if (!cles.priv) throw new Error("Ce navigateur est trop ancien pour jouer en ligne. Mets-le à jour puis réessaie.");
    const moi = idDe(cles.pub);
    const rt = new N.Realtime();
    const s = { moi, code, maitre: false, vue: null, cle: null, presents: null, relie: false, empreinte, dernier: 0, resultat: null };
    const sauvee = lire("cnhp.hote", null);
    let H = null; // état privé du maître
    if (creer) { s.code = codeNeuf(); H = { e: M.nouvelle(s.code), pubs: {}, compteurs: {}, n: 0 }; }
    else if (sauvee && sauvee.e && sauvee.e.code === code && Date.now() - sauvee.n < 864e5) H = sauvee;
    if (H) {
      s.maitre = true;
      if (navigator.locks) {
        const ok = await new Promise((res) => navigator.locks.request("cnhp-" + s.code, { ifAvailable: true }, (v) => { res(!!v); return v ? new Promise(() => {}) : null; }));
        if (!ok) { rt.onclose = null; throw new Error("Cette partie est déjà ouverte dans un autre onglet de cet appareil."); }
      }
      H.pubs[moi] = cles.pub;
      s.signataire = (await N.hostSigner()).pub;
      s.empreinte = await N.fingerprint(s.signataire);
    }
    s.lien = () => `${location.origin}${location.pathname}?partie=${s.code}&k=${s.empreinte || ""}`;

    const canal = rt.channel("cnhp-" + s.code, {
      presenceKey: moi, meta: { id: moi },
      onJoin: () => { s.relie = true; if (s.maitre) diffuser(); else canal.send("coucou", {}); change(); },
      onPresence: (p) => { s.presents = Object.keys(p); change(); },
      onMsg: recevoir
    });
    rt.on("status", (v) => { if (!v) { s.relie = false; change(); } });

    /* ----- côté maître ----- */
    let suite = Promise.resolve(), prevu = null, debit = 0;
    setInterval(() => { debit = 0; }, 1000);
    async function diffuser() {
      H.n = Math.max(Date.now(), H.n + 1);
      garder("cnhp.hote", H);
      const secrets = {};
      if (M.enJeu(H.e)) for (const j of H.e.joueurs) if (j.role === "gardien" && j.id !== moi && H.pubs[j.id])
        secrets[j.id] = await N.seal(await N.shared(H.pubs[j.id]), { cle: H.e.cle, manche: H.e.manche });
      const texte = JSON.stringify({ code: s.code, n: H.n, h: cles.pub, v: M.vue(H.e), s: secrets, r: H.compteurs });
      canal.send("etat", { t: texte, g: await N.sign(texte), p: s.signataire });
    }
    const enFile = (f) => (suite = suite.then(f).catch((x) => console.warn(x)));
    const bientot = () => { if (!prevu) prevu = setTimeout(() => { prevu = null; enFile(diffuser); }, 120); };
    const montrer = () => {
      const j = H.e.joueurs.find((x) => x.id === moi);
      s.vue = M.vue(H.e); s.cle = j && j.role === "gardien" && M.enJeu(H.e) ? H.e.cle : null; s.dernier = Date.now(); change();
    };
    async function traiter(m) {
      if (!m || !N.validPub(m.p) || ++debit > 80) return;
      const id = idDe(m.p);
      if (id === moi) return;
      const a = await N.tryOpen(await N.shared(m.p), m.b);
      if (!a || !Number.isSafeInteger(a.c) || a.c > Date.now() + 864e5) return;
      const avant = H.compteurs[id];
      if (avant && a.c < avant.c) return;
      if (!avant || a.c > avant.c) {
        if (!avant && a.t !== "entrer") return;
        let erreur = null;
        try { M.agir(H.e, id, a, false); } catch (x) { erreur = x.k ? { k: x.k, p: x.p } : { k: "Action refusée." }; }
        if (!erreur) H.pubs[id] = m.p;
        if (Object.keys(H.compteurs).length < 200 || avant) H.compteurs[id] = { c: a.c, m: erreur };
        montrer();
      }
      await diffuser();
    }

    /* ----- côté joueur ----- */
    let hotePub = null, recu = 0;
    async function lireEtat(m) {
      if (!m || typeof m.t !== "string" || !N.validPub(m.p)) return;
      if (s.signataire ? m.p.x !== s.signataire.x || m.p.y !== s.signataire.y : s.empreinte && (await N.fingerprint(m.p)) !== s.empreinte) return;
      if (!(await N.verify(m.p, m.t, m.g))) return;
      const d = JSON.parse(m.t);
      if (d.code !== s.code || d.n <= recu) return;
      recu = d.n; s.signataire = m.p; hotePub = d.h; s.vue = d.v; s.dernier = Date.now();
      const secret = d.s[moi] ? await N.tryOpen(await N.shared(hotePub), d.s[moi]) : null;
      s.cle = secret && secret.manche === d.v.manche ? secret.cle : null;
      const r = d.r[moi];
      if (attente && r && r.c >= attente.c) { const f = attente; attente = null; clearTimeout(f.minuteur); r.m ? f.ko(Object.assign(new Error(String(r.m.k)), { k: String(r.m.k), p: r.m.p })) : f.ok(); }
      change();
    }
    function recevoir(evt, m) {
      if (s.maitre) { if (evt === "coucou") bientot(); else if (evt === "action") enFile(() => traiter(m)); }
      else if (evt === "etat") enFile(() => lireEtat(m));
    }
    let attente = null, compteur = 0;
    async function agir(a) {
      if (s.maitre) {
        await new Promise((ok, ko) => enFile(async () => {
          try { M.agir(H.e, moi, a, true); ok(); } catch (x) { ko(x); return; }
          montrer(); await diffuser();
        }));
        return;
      }
      if (attente) throw new Error("Une seconde, l'action précédente est en route.");
      if (!hotePub) throw new Error("La partie n'a pas encore répondu.");
      compteur = Math.max(Date.now(), compteur + 1);
      const c = compteur, boite = await N.seal(await N.shared(hotePub), N.pad({ ...a, c }, 512));
      return new Promise((ok, ko) => {
        let essais = 0;
        attente = { c, ok, ko };
        const envoyer = () => {
          if (!attente || attente.c !== c) return;
          if (essais++ >= 5) { attente = null; ko(new Error("Pas de réponse. Vérifie ta connexion et l'appareil qui a créé la partie.")); return; }
          canal.send("action", { p: cles.pub, b: boite });
          attente.minuteur = setTimeout(envoyer, 1800);
        };
        envoyer();
      });
    }
    s.agir = agir;
    setInterval(() => { if (s.maitre) enFile(diffuser); else { if (s.relie && Date.now() - s.dernier > 7000) canal.send("coucou", {}); change(); } }, 5000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { if (s.maitre) bientot(); else canal.send("coucou", {}); } });
    if (s.maitre) montrer();
    return s;
  }
  window.CN_SALON = { ouvrir };
})();

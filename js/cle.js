/* Carte clé : à partir d'un numéro, toujours la même grille de 25 couleurs.
   Deux téléphones qui tapent le même numéro voient donc la même carte, sans Internet.
   r = rouge, b = bleu, n = Moldu (blanc), x = carte noire. L'équipe qui commence a 9 mots. */
(function (racine) {
  "use strict";
  function hasard(graine) { // mulberry32
    let a = graine >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Hasard solide du navigateur, pour les parties en ligne
  const sur = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
  function melange(liste, rnd) {
    const t = liste.slice();
    for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
    return t;
  }
  function grille(premiere, rnd) {
    const autre = premiere === "r" ? "b" : "r";
    return melange([...Array(9).fill(premiere), ...Array(8).fill(autre), ...Array(7).fill("n"), "x"], rnd);
  }
  function parNumero(numero) {
    const rnd = hasard(Math.imul(Number(numero) + 7919, 2654435761));
    for (let i = 0; i < 5; i++) rnd();
    const premiere = rnd() < 0.5 ? "r" : "b";
    return { numero: Number(numero), premiere, couleurs: grille(premiere, rnd) };
  }
  racine.CN_CLE = { parNumero, grille, melange, sur, hasard };
})(typeof window === "undefined" ? globalThis : window);

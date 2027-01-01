(function () {
  "use strict";
  const { carte, el } = window.CN_UI;
  document.getElementById("nb").textContent = window.CN_MOTS.length;
  const mots = window.CN_LANGUE === "en" ? ["Wand", "Dragon", "Secret", "Patronus", "Train", "Snape", "Broomstick", "Muggle", "Moon", "Cauldron", "Azkaban", "Snitch", "Owl", "Horcrux", "Quill",
    "Quidditch", "Snake", "Mirror", "Dobby", "Scar", "Hogwarts", "Star", "Unicorn", "Potion", "Stag"] : ["Baguette", "Dragon", "Secret", "Patronus", "Train", "Rogue", "Balai", "Moldu", "Lune", "Chaudron", "Azkaban", "Vif d'or", "Hibou", "Horcruxe", "Plume",
    "Quidditch", "Serpent", "Miroir", "Dobby", "Cicatrice", "Poudlard", "Étoile", "Licorne", "Potion", "Cerf"];
  const vues = { 1: "r", 6: "b", 7: "n", 11: "r", 13: "x", 17: "b", 20: "r" };
  const plateau = document.getElementById("exemple"), une = (i) => carte(mots[i], vues[i] ? { couleur: vues[i], vue: true } : {});
  plateau.append(...mots.map((m, i) => { const li = el("li", { class: "donne" }, une(i)); li.style.animationDelay = i * 45 + "ms"; return li; }));
  // de temps en temps, une carte se retourne
  const suite = [[9, "r"], [3, "b"], [22, "n"], [15, "r"], [19, "b"], [4, "r"], [12, "x"]];
  let n = 0;
  setInterval(() => {
    if (document.hidden || window.CN_MAGIE.calme) return;
    const [i, c] = suite[n % suite.length]; vues[i] = vues[i] ? null : c; n++;
    const r = une(i); r.classList.add("tourne"); plateau.children[i].replaceChildren(r);
    if (vues[i] && c !== "x") window.CN_MAGIE.carte(c, r);
  }, 2600);
})();

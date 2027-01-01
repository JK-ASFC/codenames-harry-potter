(function () {
  "use strict";
  const { carte, el } = window.CN_UI;
  document.getElementById("nb").textContent = window.CN_MOTS.length;
  const mots = ["Baguette", "Dragon", "Secret", "Patronus", "Train", "Rogue", "Balai", "Moldu", "Lune", "Chaudron", "Azkaban", "Vif d'or", "Hibou", "Horcruxe", "Plume",
    "Quidditch", "Serpent", "Miroir", "Dobby", "Cicatrice", "Poudlard", "Étoile", "Licorne", "Potion", "Cerf"];
  const vues = { 1: "r", 6: "b", 7: "n", 11: "r", 13: "x", 17: "b", 20: "r" };
  document.getElementById("exemple").append(...mots.map((m, i) => el("li", {}, carte(m, vues[i] ? { couleur: vues[i], vue: true } : {}))));
})();

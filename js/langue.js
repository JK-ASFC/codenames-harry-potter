/* Langue du site. Le texte français sert de clé : T("Rejoindre") rend « Join » en anglais.
   Chargé avant tout le reste, pour traduire la page avant qu'elle s'affiche. */
(function () {
  "use strict";
  const EN = {
    // toutes les pages
    "Mots de Sorciers": "Wizard Words", "En ligne": "Online", "Sur la table": "On the table", "Imprimer": "Print", "Mes mots": "My words", "Règles": "Rules",
    "Jeu de fans gratuit, sans lien avec les ayants droit de Harry Potter ni avec l'éditeur de Codenames. Textes et dessins originaux.": "A free fan-made game, not affiliated with the Harry Potter rights holders or the publisher of Codenames. Original text and artwork.",
    "Mots de Sorciers, le Codenames Harry Potter entre amis": "Wizard Words, Harry Potter Codenames with friends", "Jouer en ligne · Mots de Sorciers": "Play online · Wizard Words", "Le plateau · Mots de Sorciers": "The board · Wizard Words",
    "Carte clé · Mots de Sorciers": "Key card · Wizard Words", "Cartes à imprimer · Mots de Sorciers": "Cards to print · Wizard Words", "Mes mots · Mots de Sorciers": "My words · Wizard Words", "Règles · Mots de Sorciers": "Rules · Wizard Words",
    "rouge": "red", "vert": "green", "Moldu": "Muggle", "carte noire": "black card", "retournée": "turned over", "montré par {nom}": "picked by {nom}",
    "Langue des mots": "Word language", "Pour tous": "For everyone", "Oui": "Yes", "Non": "No", "Fermer": "Close", "Rouges": "Red", "Verts": "Green",
    "Gardien du Secret": "Secret Keeper", "Chercheurs": "Seekers", "Jouer en ligne": "Play online",
    "Activer les animations": "Turn on animations", "Couper les animations": "Turn off animations",
    // accueil
    "Un mot, un nombre, et pas de carte noire.": "One word, one number, and no black card.",
    "Le principe de Codenames dans le monde de Harry Potter : deux équipes, 25 mots sur la table, et un Gardien du Secret par équipe qui fait deviner les siens.": "Codenames in the world of Harry Potter: two teams, 25 words on the table, and a Secret Keeper on each team who helps the others guess theirs.",
    "Lire les règles": "Read the rules", "Exemple de plateau": "Sample board", "Chacun sur son téléphone": "Everyone on their own phone",
    "Le PC ou la télé montre le plateau. On rejoint avec un QR code, et seuls les Gardiens du Secret reçoivent les couleurs.": "A computer or TV shows the board. Players join with a QR code, and only the Secret Keepers receive the colours.",
    "Créer ou rejoindre": "Create or join", "Autour d'une table, avec un écran": "Around a table, with a screen",
    "Les 25 mots s'affichent sur un écran. Les deux Gardiens du Secret ouvrent la même carte clé sur leur téléphone. Marche sans connexion entre les appareils.": "The 25 words appear on a screen. Both Secret Keepers open the same key card on their phones. The devices don't need to be connected to each other.",
    "Afficher le plateau": "Show the board", "Ouvrir une carte clé": "Open a key card", "Avec de vraies cartes": "With real cards", "Plus de 400": "More than 400",
    "cartes mots, 40 cartes clés et les jetons rouges, verts, Moldus et noir, sur des feuilles A4 à découper.": "word cards, 40 key cards and the red, green, Muggle and black tiles, on A4 sheets to cut out.", "Préparer l'impression": "Get ready to print",
    // entrée en ligne
    "Créer une partie": "Create a game", "Le mieux : depuis un PC ou une télé, qui montre le plateau à tous. Cette page doit rester ouverte pendant la partie.": "Best from a computer or TV that shows everyone the board. This page must stay open during the game.",
    "Créer sur cet écran": "Create on this screen", "Sans PC : ton prénom": "No computer? Your first name", "Créer et jouer": "Create and play", "Rejoindre": "Join", "Code de la partie": "Game code", "Ton prénom": "Your first name",
    "Afficher le plateau seulement": "Just show the board", "Recherche de la partie…": "Looking for the game…", "Rejoindre la partie {code}": "Join game {code}", "Écris ton prénom.": "Enter your first name.", "Le code fait 4 lettres.": "The code has 4 letters.",
    "Aucune partie ne répond avec ce code. Vérifie les lettres, et que l'appareil qui l'a créée garde la page ouverte.": "No game answers to this code. Check the letters, and that the device that created it still has the page open.",
    "Ce navigateur est trop ancien pour jouer en ligne. Mets-le à jour puis réessaie.": "This browser is too old to play online. Update it, then try again.", "Cette partie est déjà ouverte dans un autre onglet de cet appareil.": "This game is already open in another tab on this device.",
    "Une seconde, l'action précédente est en route.": "One second, your last action is still on its way.", "La partie n'a pas encore répondu.": "The game hasn't answered yet.", "Pas de réponse. Vérifie ta connexion et l'appareil qui a créé la partie.": "No answer. Check your connection and the device that created the game.",
    "Connexion coupée, nouvelle tentative…": "Connection lost, trying again…", "L'appareil qui a créé la partie ne répond plus. Sa page doit rester ouverte à l'écran : la partie reprendra toute seule.": "The device that created the game has stopped answering. Its page must stay open on screen. The game will carry on by itself.",
    // salle d'attente
    "Scanne le QR code avec l'appareil photo du téléphone, ou tape le code sur le site.": "Scan the QR code with your phone's camera, or type the code on the site.", "Envoyer le lien": "Send the link", "Lien copié": "Link copied", "QR code pour rejoindre la partie": "QR code to join the game",
    "Équipe rouge": "Red team", "Équipe verte": "Green team", "Je donne les indices": "I'll give the clues", "Place libre": "Open spot", "Je devine": "I'll guess", "Sans équipe : {noms}": "No team yet: {noms}",
    "Tout le monde est prêt.": "Everyone is ready.", "La partie va être lancée depuis l'appareil qui l'a créée.": "The game will be started from the device that created it.",
    "Façon de jouer": "How to play", "Deux équipes": "Two teams", "Une seule équipe (2 ou 3 joueurs)": "One team (2 or 3 players)", "Mots": "Words", "Avec les mots de grands fans": "Include words for superfans", "Ajouter ou modifier des mots": "Add or edit words",
    "Chrono par tour": "Turn timer", "Aucun": "None", "1 min": "1 min", "1 min 30": "1 min 30", "2 min": "2 min", "3 min": "3 min",
    "Cet appareil tient la partie, donc il connaît les couleurs, même s'il ne te les montre pas. Pour une partie sans soupçon, crée-la depuis un PC ou prends le rôle de Gardien du Secret.": "This device runs the game, so it knows the colours even though it doesn't show them to you. To keep things above suspicion, create the game on a computer or be a Secret Keeper.",
    "Lancer la partie": "Start the game", "Gérer la partie": "Manage the game", "Remplacer {nom}": "Replace {nom}", "Remplacer par…": "Replace with…", "Retirer": "Remove", "Sûr ?": "Sure?", "Arrêter cette partie": "Stop this game", "Revenir à la salle d'attente ?": "Go back to the lobby?",
    // partie
    "mots à trouver": "words to find", "mot à trouver": "word to find", "Partie finie": "Game over", "Gagné !": "You win!", "Perdu…": "You lose…", "Les Rouges gagnent !": "Red wins!", "Les Verts gagnent !": "Green wins!",
    "Vous avez retourné la carte noire.": "You turned over the black card.", "L'autre équipe a retourné la carte noire.": "The other team turned over the black card.", "Score : {n}, le nombre de mots verts encore cachés.": "Score: {n}, the number of green words still hidden.",
    "Tous les mots verts ont été découverts.": "All the green words were found.", "Tous leurs mots sont trouvés.": "All their words have been found.", "Victoires : Rouges {r}, Verts {b}.": "Wins: Red {r}, Green {b}.",
    "Encore {n} cartes au plus": "Up to {n} more cards", "Encore {n} carte au plus": "Up to {n} more card", "Autant de cartes que vous voulez": "As many cards as you like",
    "Au tour des Verts, joués par le jeu : le Gardien du Secret couvre un mot vert.": "Green's turn, played by the game: the Secret Keeper covers a green word.", "Le Gardien du Secret des Rouges cherche un indice…": "Red's Secret Keeper is thinking of a clue…", "Le Gardien du Secret des Verts cherche un indice…": "Green's Secret Keeper is thinking of a clue…",
    "Ton indice, un seul mot": "Your clue, one word only", "Pour combien de mots ?": "For how many words?", "Donner l'indice": "Give the clue", "illimité": "unlimited",
    "Touche une carte pour la montrer à ton équipe.": "Tap a card to point it out to your team.", "« {mot} » : retourner cette carte ?": "“{mot}”: turn over this card?", "Retourner la carte": "Turn over the card", "Finir le tour": "End turn", "Passer la main ?": "End your turn?",
    "L'indice adverse est refusé : touche un de tes mots pour le couvrir gratuitement, ou donne directement ton indice.": "The other team's clue was rejected: tap one of your words to cover it for free, or go straight to your clue.", "Touche le mot vert que les Verts trouvent ce tour-ci.": "Tap the green word that Green finds this turn.", "Couvrir « {mot} »": "Cover “{mot}”",
    "Refuser cet indice": "Reject this clue", "L'indice ne respecte pas les règles ?": "Does the clue break the rules?", "Ton équipe réfléchit. Ne dis rien, ne montre rien !": "Your team is thinking. Say nothing, show nothing!",
    "La partie est lancée. Viens deviner avec :": "The game has started. Come and guess with:", "les Rouges": "Red", "les Verts": "Green", "Ton équipe attend son indice.": "Your team is waiting for its clue.", "C'est à l'autre équipe.": "It's the other team's turn.", "L'autre équipe réfléchit.": "The other team is thinking.",
    "Rejouer": "Play again", "Changer les équipes": "Change teams", "La prochaine partie se lance depuis l'appareil qui a créé celle-ci.": "The next game starts from the device that created this one.",
    "Déroulé": "Game log", "Équipes": "Teams", "{nom} retourne": "{nom} turns over", "{nom} passe la main": "{nom} ends the turn", "{nom} refuse l'indice « {mot} »": "{nom} rejects the clue “{mot}”", "« {mot} » est couvert": "“{mot}” is covered", "le jeu gagne": "the game wins", "victoire !": "victory!",
    "Choisis un nombre : combien de mots vont avec ton indice ?": "Pick a number: how many words go with your clue?",
    "« {indice} » ressemble à « {mot} », encore sur la table. Si c'est la même famille de mots, c'est interdit. Sinon, envoie encore une fois.": "“{indice}” looks like “{mot}”, which is still on the table. If they're from the same word family, it isn't allowed. If not, send it again.",
    "Tour des Verts": "Green's turn", "Aux Rouges": "Red's turn", "Aux Verts": "Green's turn", "Temps écoulé !": "Time's up!",
    // règles appliquées par le jeu
    "Écris un indice.": "Enter a clue.", "L'indice doit être un seul mot.": "The clue must be a single word.", "« {mot} » est encore sur la table : choisis un autre mot.": "“{mot}” is still on the table: choose another word.",
    "Il manque un Gardien du Secret dans l'équipe rouge.": "The red team needs a Secret Keeper.", "Il manque un Gardien du Secret dans l'équipe verte.": "The green team needs a Secret Keeper.", "Il manque quelqu'un pour deviner dans l'équipe rouge.": "The red team needs someone to guess.", "Il manque quelqu'un pour deviner dans l'équipe verte.": "The green team needs someone to guess.",
    "Action refusée.": "Action refused.", "Cette carte n'est plus à jouer.": "This card is no longer in play.", "Seul l'appareil qui a créé la partie peut faire ça.": "Only the device that created the game can do that.", "Ce prénom est déjà pris.": "This name is already taken.", "La partie est complète.": "The game is full.",
    "Rejoins d'abord la partie.": "Join the game first.", "Place inconnue.": "Unknown spot.", "Les places sont bloquées pendant la partie.": "You can't change places during the game.", "Dans ce mode, tout le monde joue avec les rouges.": "In this mode, everyone plays for Red.", "Cette équipe a déjà son Gardien du Secret.": "This team already has its Secret Keeper.",
    "Termine d'abord la partie.": "Finish the game first.", "Une partie est déjà en cours.": "A game is already in progress.", "Il faut 25 mots différents.": "You need 25 different words.", "Ce n'est pas à toi de donner un indice.": "It's not your turn to give a clue.", "Choisis un nombre.": "Pick a number.",
    "Ce n'est pas à toi de deviner.": "It's not your turn to guess.", "Quelqu'un de ton équipe a déjà retourné une carte.": "Someone on your team has already turned over a card.", "Ce n'est pas à toi de jouer.": "It's not your turn.", "Il faut retourner au moins une carte.": "You must turn over at least one card.",
    "Seul le Gardien du Secret adverse peut refuser un indice.": "Only the other team's Secret Keeper can reject a clue.", "Tu ne peux pas couvrir de carte maintenant.": "You can't cover a card right now.", "Choisis un mot de ton équipe.": "Choose one of your team's words.", "Choisis un mot vert.": "Choose a green word.",
    "Remplacement impossible.": "That replacement isn't possible.", "Cette personne est déjà Gardien du Secret.": "This person is already a Secret Keeper.", "Action inconnue.": "Unknown action.",
    // plateau sur un écran et carte clé
    "mots trouvés": "words found", "Carte noire !": "Black card!", "Nouveaux mots": "New words", "Grands fans": "Superfans", "Comment faire": "How it works", "Les couleurs sont sur les téléphones": "The colours are on the phones", "QR code vers la carte clé": "QR code to the key card",
    "Les deux Gardiens du Secret scannent ce QR code.": "Both Secret Keepers scan this QR code.", "L'un tire un numéro et le montre à l'autre, qui tape le même. Ils ont alors la même carte clé. Personne d'autre ne doit voir ce numéro.": "One draws a number and shows it to the other, who types the same one. They now have the same key card. Nobody else may see this number.",
    "Le cadre de la carte clé donne l'équipe qui commence.": "The frame of the key card shows which team starts.", "Quand une équipe choisit un mot, touche la carte ici et indique la couleur annoncée par les Gardiens du Secret.": "When a team picks a word, tap the card here and enter the colour the Secret Keepers announce.",
    "Rouge": "Red", "Vert": "Green", "Moldu (blanc)": "Muggle (white)", "Carte noire": "Black card", "Remettre le mot": "Turn back", "Changer les 25 mots ?": "Change all 25 words?", "La partie affichée sera effacée.": "The game on screen will be cleared.", "Changer": "Change", "Garder": "Keep",
    "Carte clé": "Key card", "Réservé aux deux Gardiens du Secret. Le même numéro donne la même carte sur les deux téléphones.": "For the two Secret Keepers only. The same number gives the same card on both phones.", "Numéro de la carte, de 1 à 9999": "Card number, from 1 to 9999", "Voir la carte": "Show the card", "Tirer au hasard": "Draw at random", "Cacher": "Hide",
    "Le haut de cette carte correspond au haut du plateau.": "The top of this card matches the top of the board.", "Tape un numéro entre 1 et 9999.": "Type a number between 1 and 9999.", "Carte clé, ligne par ligne : {couleurs}": "Key card, row by row: {couleurs}", "Carte n° {n} · les Rouges commencent": "Card no. {n} · Red starts", "Carte n° {n} · les Verts commencent": "Card no. {n} · Green starts",
    // impression
    "Cartes à imprimer": "Cards to print", "Choisis ce que tu veux, puis imprime en A4, à 100 %, sans marge ajoutée. Un papier épais (200 g environ) tient mieux. Découpe sur les traits.": "Choose what you want, then print on A4 at 100%, with no added margins. Thick paper (about 200 gsm) holds up better. Cut along the lines.",
    "Cartes mots": "Word cards", "Le reste de la boîte": "The rest of the box", "Les cartes clés portent un numéro : il marche aussi sur la page « carte clé » du téléphone.": "Each key card has a number, which also works on the “key card” page on your phone.",
    "Les {n} mots": "All {n} words", "Les {n} mots pour tous": "The {n} words for everyone", "40 cartes clés": "40 key cards", "Les jetons de couleur": "The coloured tiles", "n° {n}": "no. {n}", "{n} feuilles A4": "{n} A4 sheets", "{n} feuille A4": "{n} A4 sheet", "Choisis au moins une chose.": "Choose at least one thing.",
    // mes mots
    "Ajoute des mots, ou touche un mot de la liste pour le modifier ou le retirer. Tes changements restent sur cet appareil : fais-les sur celui qui crée la partie ou qui imprime les cartes.": "Add words, or tap a word in the list to edit or remove it. Your changes stay on this device, so make them on the one that creates the game or prints the cards.",
    "Nouveaux mots, un par ligne ou séparés par des virgules": "New words, one per line or separated by commas", "Ajouter": "Add", "Pour grands fans seulement": "For superfans only", "Chercher un mot": "Find a word", "Garder ou partager ma liste": "Keep or share my list",
    "Le fichier contient tes ajouts et tes changements. Ouvre-le sur un autre appareil pour y retrouver les mêmes mots. Il remplace la liste personnelle de cet appareil.": "The file holds your additions and changes for the language shown above. Open it on another device to get the same words there. It replaces that device's personal list.",
    "Télécharger ma liste": "Download my list", "Ouvrir une liste": "Open a list", "Fichier de mots": "Word file", "Modifier le mot": "Edit the word", "Mot, 24 caractères au plus": "Word, 24 characters at most", "Enregistrer": "Save", "Retirer du jeu": "Remove from the game", "Remettre le mot d'origine": "Restore the original word",
    "Personnages": "Characters", "Créatures": "Creatures", "Sortilèges": "Spells", "Potions et gourmandises": "Potions and treats", "Objets": "Objects", "Lieux": "Places", "École et Quidditch": "School and Quidditch", "Monde magique": "Wizarding world",
    "Retirés du jeu, touche un mot pour le remettre": "Removed from the game, tap a word to put it back", "grands fans": "superfans", "Remettre {mot}": "Put back {mot}", "« {mot} » est déjà dans la liste.": "“{mot}” is already in the list.", "Aucun mot ne correspond.": "No matching words.",
    "{n} mots en jeu, dont {f} pour tous. Ajoutés par toi : {a}.": "{n} words in play, {f} of them for everyone. Added by you: {a}.", "Effacer tous tes changements ?": "Clear all your changes?", "Revenir à la liste d'origine": "Go back to the original list", "Écris au moins un mot.": "Enter at least one word.", "24 caractères au plus": "24 characters at most", "il faut au moins une lettre": "it needs at least one letter",
    "déjà dans la liste": "already in the list", "1000 ajouts au plus": "1000 additions at most", "Pas ajouté : {mots}.": "Not added: {mots}.", "Mot d'origine : {mot}": "Original word: {mot}", "Mot refusé : {raison}.": "Word refused: {raison}.", "Écris un mot.": "Enter a word.", "Ce mot est déjà dans la liste.": "This word is already in the list.", "Le mot d'origine est déjà dans la liste.": "The original word is already in the list.",
    "Il faut garder au moins 25 mots « pour tous ».": "Keep at least 25 words “for everyone”.", "Ce navigateur refuse d'enregistrer. Quitte la navigation privée puis réessaie.": "This browser won't save. Leave private browsing, then try again.", "Ce fichier n'est pas une liste de mots de ce jeu.": "This file isn't a word list for this game."
  };
  let choisie = null;
  try { choisie = localStorage.getItem("cnhp.langue"); } catch (e) { /* rien */ }
  const demandee = new URLSearchParams(location.search).get("lang");
  const L = [demandee, choisie].find((x) => x === "fr" || x === "en") || (/^fr/i.test(navigator.language || "fr") ? "fr" : "en");
  const manquants = new Set();
  const T = (k, p) => {
    let t = k;
    if (L === "en" && k) { if (Object.hasOwn(EN, k)) t = EN[k]; else manquants.add(k); }
    return p ? t.replace(/\{(\w+)\}/g, (_, x) => (p[x] == null ? "" : p[x])) : t;
  };
  T.erreur = (x) => T(x.k || x.message || "", x.p);
  T.manquants = manquants;
  window.CN_LANGUE = L; window.CN_T = T;
  const html = document.documentElement;
  html.lang = L; html.classList.add("traduit");
  function traduire() {
    if (L === "en") {
      const t = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = t.nextNode());) { const k = n.data.replace(/\s+/g, " ").trim(); if (/\p{L}/u.test(k) && !n.parentElement.closest("[data-langue],script")) n.data = n.data.replace(/^(\s*)[^]*?(\s*)$/, (_, a, b) => a + T(k) + b); }
      document.querySelectorAll("[aria-label]").forEach((n) => n.setAttribute("aria-label", T(n.getAttribute("aria-label"))));
      document.title = T(document.title);
    }
    const autre = L === "en" ? "fr" : "en", b = document.createElement("button");
    b.type = "button"; b.className = "sobre petit"; b.id = "langue"; b.lang = autre; b.textContent = autre === "en" ? "English" : "Français";
    b.addEventListener("click", () => { try { localStorage.setItem("cnhp.langue", autre); } catch (e) { /* rien */ } const u = new URL(location.href); u.searchParams.delete("lang"); if (u.href === location.href) location.reload(); else location.replace(u); });
    document.querySelector(".barre").append(b);
    html.classList.remove("traduit");
  }
  // « interactive » arrive avant les autres scripts : on ne traduit ainsi que la page, jamais les mots du jeu ni les prénoms
  if (document.readyState === "loading") document.addEventListener("readystatechange", traduire, { once: true }); else traduire();
})();

/* Liste de mots du jeu. Une ligne = une famille. Un mot suivi de * est réservé aux grands fans.
   Pour ajouter un mot : l'écrire entre deux virgules, c'est tout (24 lettres au plus). */
(function (racine) {
  "use strict";
  const LISTE = {
    "Personnages": `Harry, Hermione, Ron, Dumbledore, Hagrid, Rogue, McGonagall, Voldemort, Drago, Sirius, Lupin, Ginny, Neville, Luna,
      Fred, George, Percy, Bill, Charlie, Molly, Arthur, Dobby, Kreattur, Winky*, Bellatrix, Lucius, Narcissa*, Queudver, James, Lily,
      Dudley, Pétunia, Vernon, Tante Marge, Ombrage, Lockhart, Quirrell, Maugrey, Slughorn, Trelawney, Flitwick, Chourave, Bibine,
      Gobe-Planche*, Rusard, Miss Teigne, Pomfresh, Madame Pince*, Cédric, Cho Chang, Krum, Fleur, Madame Maxime, Karkaroff, Crabbe, Goyle,
      Pansy*, Seamus, Lavande, Parvati, Dubois, Lee Jordan*, Tonks, Kingsley*, Fudge, Scrimgeour*, Croupton, Rita Skeeter, Ollivander,
      Jedusor, Grindelwald, Flamel, Mimi Geignarde, Nick, Baron Sanglant, Dame Grise, Moine Gras*, Peeves, Hedwige, Buck, Croûtard,
      Pattenrond, Fumseck, Nagini, Touffu, Aragog, Norbert, Crockdur, Coquecigrue*, Errol*, Firenze*, Gripsec, Graup*, Greyback, Dolohov*,
      Regulus*, Abelforth*, Ariana*, Bathilda*, Xenophilius*, Stan Rocade*, Binns*, Godric, Salazar, Helga*, Rowena*, Merlin, Katie Bell*,
      Zabini*, Mondingus*, Gaunt*`,
    "Créatures": `Dragon, Basilic, Hippogriffe, Phénix, Centaure, Licorne, Troll, Géant, Gobelin, Elfe, Loup-garou, Vampire, Fantôme,
      Épouvantard, Détraqueur, Sombral, Acromentule*, Araignée, Serpent, Hibou, Chouette, Crapaud, Rat, Chat, Cerf, Chien, Sphinx, Sirène,
      Strangulot*, Botruc*, Niffleur, Scroutt*, Lutin, Gnome, Mandragore, Vélane*, Animagus, Inferius*, Veracrasse*, Boursouflet*, Fléreur*,
      Magyar à pointes*, Goule, Calmar géant, Lion, Aigle, Blaireau, Corbeau, Furet, Paon, Nargole*, Joncheruine*`,
    "Sortilèges": `Accio, Lumos, Expelliarmus, Stupéfix, Alohomora, Avada Kedavra, Wingardium Leviosa, Endoloris, Impero, Sectumsempra,
      Riddikulus, Oubliettes, Reparo, Protego, Nox*, Petrificus Totalus, Levicorpus*, Assurdiato*, Patronus, Charme, Maléfice, Malédiction,
      Impardonnable, Bouclier, Lévitation, Duel, Étincelle, Transplaner, Métamorphose, Occlumancie, Légilimancie*, Fourchelang,
      Serment inviolable, Fidelitas*`,
    "Potions et gourmandises": `Polynectar, Felix Felicis, Veritaserum, Amortentia*, Philtre d'amour, Tue-loup*, Poussos*, Chaudron, Fiole,
      Bézoard, Antidote, Poison, Élixir, Racine, Bièraubeurre, Chocogrenouille, Jus de citrouille, Hydromel, Bonbon, Sorbet citron,
      Dragée surprise, Festin, Gâteau, Crème Canari*, Dictame*, Branchiflore, Aconit*, Filet du Diable, Saule cogneur, Mimbulus*`,
    "Objets": `Baguette, Balai, Choixpeau, Cape, Carte du Maraudeur, Pierre philosophale, Retourneur de temps, Horcruxe, Relique, Vif d'or,
      Cognard, Souafle, Batte, Nimbus 2000, Éclair de feu, Pensine, Miroir du Riséd, Coupe de feu, Épée, Médaillon, Diadème, Bague,
      Journal intime, Portoloin, Rapeltout, Beuglante, Déluminateur, Scrutoscope*, Glace à l'Ennemi*, Poudre de Cheminette, Ford Anglia,
      Magicobus, Poudlard Express, Grimoire, Parchemin, Plume, Encre, Robe, Chapeau pointu, Cravate, Écharpe, Pull, Lunettes, Cicatrice,
      Chaussette, Valise, Cage, Clé, Échiquier, Boule de cristal, Tasse, Gallion, Mornille, Noise*, Moto, Sablier, Bougie, Télescope,
      Bombabouse*, Feu d'artifice, Oreille à rallonge, Plume à Papote*, Livre, Lettre, Horloge, Tableau, Armure, Lanterne,
      Main de la Gloire*, Armoire à Disparaître, Tente, Baignoire, Œuf d'or, Crochet, Crâne, Statue, Tapisserie, Masque`,
    "Lieux": `Poudlard, Pré-au-Lard, Chemin de Traverse, Allée des Embrumes, Gringotts, Azkaban, Beauxbâtons, Durmstrang, Forêt interdite,
      Grande Salle, Salle sur Demande, Chambre des Secrets, Cabane hurlante, Terrier, Privet Drive, Placard, Square Grimmaurd,
      Godric's Hollow, Voie 9 ¾, Londres, Ministère, Sainte-Mangouste*, Chaudron Baveur, Trois Balais, Tête de Sanglier*, Honeydukes,
      Zonko*, Fleury et Bott*, Cachot, Serre, Volière, Bibliothèque, Réserve, Infirmerie, Toilettes, Cuisine, Dortoir, Escalier, Couloir,
      Lac, Pont, Tunnel, Cimetière, Manoir, Gare, Stade, Coffre-fort, Nurmengard*, Little Hangleton*, Grotte, Passage secret`,
    "École et Quidditch": `Gryffondor, Serpentard, Serdaigle, Poufsouffle, Quidditch, Attrapeur, Gardien, Poursuiveur, Batteur, Préfet,
      Directeur, Professeur, Élève, Examen, Retenue, BUSE, ASPIC*, Divination, Botanique, Arithmancie*, Rune, Astronomie, Trophée,
      Bal de Noël, Tournoi, Champion, Labyrinthe, Vacances, Concierge, Capitaine, Équipe`,
    "Monde magique": `Sorcier, Moldu, Cracmol, Sang-Pur, Auror, Mangemort, Ordre du Phénix, Marque des Ténèbres, Magenmagot*, Prophétie,
      Élu, Survivant, Gazette, Chicaneur*, Héritier, Orphelin, Parrain, Jumeau, Traître, Espion, Prisonnier, Prince, Mort, Âme, Amour,
      Courage, Secret, Lune, Étoile, Rêve, Souvenir, Magie noire, Sang, Glace, Nuit, Halloween, Mystère, Bataille, Chanson, Ombre, Larme,
      Mariage, Procès, Évasion, Langue-de-Plomb*`
  };
  const MOTS = [];
  Object.entries(LISTE).forEach(([famille, texte]) => texte.split(",").forEach((m) => {
    const mot = m.replace(/\s+/g, " ").trim();
    if (mot) MOTS.push({ mot: mot.replace("*", ""), fan: mot.endsWith("*"), famille });
  }));
  racine.CN_MOTS = MOTS;
})(typeof window === "undefined" ? globalThis : window);

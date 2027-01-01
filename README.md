# Mots de Sorciers

Un Codenames sur le thème de Harry Potter, fait par des fans : 432 mots, à jouer de trois façons.

- **En ligne** (`enligne.html`) : un PC ou une télé crée la partie et montre le plateau, chacun rejoint avec un QR code. Seuls les Gardiens du Secret reçoivent les couleurs.
- **Autour d'un écran** (`table.html` et `cle.html`) : 25 mots à l'écran, et la même carte clé sur les deux téléphones grâce à un numéro.
- **Avec des cartes** (`imprimer.html`) : cartes mots, 40 cartes clés et jetons à découper.

Les règles (`regles.html`) suivent celles du jeu d'origine : [règles en français](https://langues-communication.ube.fr/wp-content/uploads/2024/06/Regles-Code-Names-VF.pdf), [en anglais](https://www.buffalolib.org/sites/default/files/gaming-unplugged/inst/Codenames%20Instructions.pdf).

## Ajouter des mots

Sur le site, la page `mots.html` permet d'ajouter, de modifier ou de retirer des mots. Ces changements restent dans le navigateur ; un fichier permet de les porter sur un autre appareil.

Pour changer la liste de tout le monde : tout est dans `js/mots.js`, famille par famille. Un `*` après un mot le réserve aux « grands fans ».

## Langues

Le site existe en français et en anglais : il suit la langue du navigateur, et un bouton en haut permet d'en changer. Les traductions sont dans `js/langue.js`, et les règles sont écrites dans les deux langues dans `regles.html`. La langue des mots se choisit à part, avant de lancer la partie.

## Partie en ligne

Aucune base de données : la partie vit dans la page de l'appareil qui l'a créée, qui doit rester ouverte. Recharger cette page ne perd rien. Les messages passent par le relais Supabase Realtime déjà utilisé par Loup Garou, sans rien y enregistrer.

- L'état public est signé par l'appareil qui a créé la partie.
- Les couleurs sont chiffrées séparément pour chaque Gardien du Secret : elles n'arrivent jamais en clair sur le téléphone d'un Chercheur.
- **Limite** : l'appareil qui crée la partie connaît les couleurs. Le créer depuis un PC qui ne joue pas évite tout soupçon.

| Fichier | Rôle |
|---|---|
| `js/moteur.js` | Règles du jeu, sans affichage |
| `js/cle.js` | Cartes clés et tirages |
| `js/salon.js`, `js/reseau.js` | Échanges entre les appareils |
| `js/enligne.js` | Écran de la partie en ligne |

## Tests

```bash
node test/regles.mjs     # règles, mots et cartes clés
node test/partie.js      # partie complète, un PC et quatre téléphones (Playwright)
node test/mes-mots.js    # ajouter, modifier, retirer et partager des mots
node test/anglais.js     # site et partie en anglais
```

Polices : Cinzel Decorative, IM Fell English et Alegreya Sans (licence OFL, dans `fonts/`). Le décor et les effets sont dessinés par `js/magie.js` ; un bouton en bas de page les coupe.
Jeu gratuit, sans lien avec les ayants droit de Harry Potter ni avec l'éditeur de Codenames.

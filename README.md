# Histoire de l'art

Une petite application pour apprendre l'histoire de la peinture : simple, rapide, amusante.

- **Par jour** : un peintre par jour, son histoire en bref et un tableau
- **Frise** : 27 mouvements, du Moyen Âge à l'art urbain, et 114 peintres
- **Tableaux** : la galerie, avec recherche et filtres
- **Quiz** : 10 questions par partie

Il n'y a rien à installer. Pour l'essayer, ouvre `index.html` dans ton navigateur.

## Mettre l'application en ligne

Une fois les fichiers dans le dépôt :

1. ouvre **Settings**, puis **Pages** ;
2. dans **Branch**, choisis `main` et `/ (root)`, puis **Save** ;
3. après une minute ou deux, l'adresse du site s'affiche en haut de cette page.

Avec un compte GitHub gratuit, le dépôt doit être public pour utiliser Pages. Le site est alors visible par toute personne qui a l'adresse.

## Installer sur un téléphone

Ouvre l'adresse du site sur le téléphone en ajoutant `?installer` à la fin : la fenêtre d'installation s'affiche. Le bouton **Installer**, en haut de la page, ouvre la même fenêtre.

Si l'installation ne se lance pas toute seule :

- **Android** : dans Chrome, touche les trois points, puis « Ajouter à l'écran d'accueil » ;
- **iPhone** : dans Safari, touche Partager, puis « Sur l'écran d'accueil ».

L'application installée se met à jour seule à l'ouverture. Sans réseau, elle garde les textes et les tableaux déjà vus.

## Les fichiers

| Fichier | Contenu |
| --- | --- |
| `index.html` | la page et les styles |
| `app.js` | l'application |
| `data.js` | tous les textes : mouvements, peintres, œuvres, anecdotes |
| `img1` à `img4` | les tableaux, en deux tailles (`nom-s.webp` est la vignette) |
| `fonts` | les polices et leurs licences |
| `manifest.webmanifest`, `icones`, `sw.js` | l'installation sur téléphone et le fonctionnement sans réseau |

## Modifier un texte ou ajouter un tableau

Tous les textes se changent dans `data.js`. Pour ajouter un tableau :

1. place `nom.webp` et `nom-s.webp` dans `img4` ;
2. ajoute une ligne à la fin de `data.js`, dans `IMAGES` : `"nom":[largeur,hauteur,largeur de la vignette,"#couleur",4]` (le dernier chiffre est le numéro du dossier) ;
3. ajoute l'œuvre dans la liste `o` du peintre : `["nom","Titre","date","lieu","ce qu'il faut regarder"]`.

## Tes données

La progression, le record du quiz et les images que tu accroches restent dans ton navigateur. Rien n'est envoyé sur GitHub. Pour passer tes images sur un autre appareil : **Tableaux**, tout en bas, **Enregistrer mes images**, puis **Reprendre un fichier** sur l'autre appareil.

## Crédits

- Tableaux : œuvres du domaine public, via Wikimedia Commons, la National Gallery of Art (Washington), le Metropolitan Museum (New York) et le Cleveland Museum of Art, en libre accès. Les tableaux encore sous droits, ou sans photo libre, sont remplacés par une case vide.
- Polices : Syne et Hanken Grotesk, sous licence SIL Open Font License 1.1.

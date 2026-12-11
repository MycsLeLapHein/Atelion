# Atelion

**Plans 2D / 3D et fiches de débit pour la menuiserie** — une application web, un seul fichier HTML, toutes les cotes en centimètres.

> Conçue pour l'atelier : on pose un meuble, on tape ses cotes, on voit le plan et la vue 3D, et on sort la liste de panneaux à débiter.

---

## Fonctionnalités

### Plans
- **Plan 2D** coté, avec grille et règles graduées en cm, accrochage au cm / aux murs / aux arêtes des autres meubles.
- **Vue 3D** temps réel (moteur maison, aucune librairie 3D), ombres portées, caméra orbitale, vues Iso / Dessus / Face.
- **2D + 3D côte à côte** pour contrôler en travaillant.
- Poignées de déplacement, redimensionnement et rotation (pas de 5°).

### 20 formes prêtes à l'emploi, modifiables au cm
Placard 2 portes · Bibliothèque · Commode · Meuble TV · Étagère murale · Table · Table ronde · Bureau · Chaise · Banc · Meuble bas + plan de travail · Îlot central · Meuble haut · Lit · Escalier · Bloc · Planche · Colonne — plus un **meuble sur mesure** assemblé **panneau par panneau** (joues, dessus, dessous, fond, tablettes, portes, pieds) avec orientation Face / Côté / À plat.

### Bois du commerce
Catégorie de la bibliothèque Menuiserie : planches (sapin, chêne, noyer), tasseaux, liteaux, chevrons, solives, poutres, madriers, plinthe, tablette, plan de travail, panneaux contreplaqué et lamellé-collé, aux formats courants. Cotes modifiables, comptées dans le débit.

### Débit & sorties
- **Fiche de débit** : longueur, largeur, épaisseur, quantité, m², métrage de chant, volume, détail par élément.
- **Impression** d'une planche A4 (plan + vue 3D + fiche de débit + cartouche).
- Export **PNG** (plan et 3D), export **CSV** du débit, **enregistrement** du projet en `.json`.

### Confort
- Sauvegarde automatique dans le navigateur, **annuler/rétablir**, raccourcis clavier complets.
- **Version tactile** : tiroirs, zoom par pincement, cibles agrandies.
- **Deux projets indépendants** : Menuiserie et Architecte ont chacun leur nom et leur sauvegarde (navigateur, fichier, cloud).
- **Compte Google + sauvegarde cloud** via Firebase (optionnel, voir [README-firebase.md](README-firebase.md)).

---

## Démarrage rapide

L'application doit être servie en `http(s)` : la connexion Google et Firebase refusent `file://`.

```bash
# dans ce dossier
npx serve .
# ou
python -m http.server 8000
```

Puis ouvrir **http://localhost:8000/atelion.html**

## Déploiement

### Firebase Hosting (recommandé)

```bash
npm install -g firebase-tools
firebase login
firebase use --add        # choisir le projet atelion-5b5f1
firebase deploy --only hosting
```

→ `https://atelion-5b5f1.web.app`

### GitHub Pages

Le fichier `index.html` redirige vers `atelion.html` : activez **Settings → Pages → Deploy from branch → main / (root)**.
⚠️ Ajoutez ensuite le domaine `votrepseudo.github.io` dans **Firebase → Authentication → Paramètres → Domaines autorisés**, sinon la connexion Google sera refusée.

---

## Structure

```
atelion.html          application complète (HTML + CSS + JS, sans dépendance)
index.html            redirection vers atelion.html (GitHub Pages)
manifest.json         manifeste PWA (installation en application)
sw.js                 service worker (hors ligne, cache)
icon-192.png          icônes de l'application
icon-512.png
icon-maskable-512.png
models/               61 modèles 3D CC0 (.glb, pack v3) du mode Architecte, chargés à la demande
vendor/firebase/      SDK Firebase 11.0.2 (copie du paquet npm, Apache-2.0) pour la partie Cloud
firebase.json         configuration Hosting
firestore.rules       règles de sécurité Firestore
README-firebase.md    mise en place de la connexion Google + cloud
```

L'application est **autonome** : le fichier `atelion.html` fonctionne seul, sans build ni dépendance. La partie « Cloud » charge le SDK Firebase depuis `vendor/firebase/`, et uniquement si la configuration est renseignée.

## Données & confidentialité

Tout est calculé et stocké **dans le navigateur** (localStorage) par défaut.
Si vous activez le cloud, vos plans sont enregistrés dans **votre** projet Firebase (`users/{uid}/projets/{id}`), protégés par les règles fournies : chaque compte ne voit que ses propres projets.

## Sécurité

- **Fichiers importés** : les identifiants et textes d'un projet `.json` sont vérifiés et échappés avant affichage (pas d'injection de code via un fichier piégé).
- **Content-Security-Policy** (balise `<meta>` en haut d'`atelion.html`) : seuls le site, le SDK local et les services Google/Firebase nécessaires sont autorisés. Si vous ajoutez une ressource externe ou changez de projet Firebase, mettez cette balise à jour (`frame-src` contient le domaine `authDomain`).
- **SDK Firebase local** : copié depuis le paquet npm `firebase@11.0.2` (intégrité vérifiée), l'import vers gstatic est remplacé par `./firebase-app.js`. Pour mettre à jour : `npm pack firebase@X`, copier `firebase-app.js`, `firebase-auth.js`, `firebase-firestore.js`, faire le même remplacement, puis changer le chemin dans `atelion.html` et `sw.js`.
- **Anti-clickjacking** : l'application refuse de s'afficher dans le cadre d'un autre site.

---

© Atelion — menuiserie & agencement. Code fourni pour un usage personnel ; pas de licence de redistribution.


## Version 2

Interface refaite : plan 2D canvas, vue 3D WebGL (ombres, arêtes, sélection par rayon), bouton « Remplacer » pour changer la forme d'un meuble ou d'un panneau. Les projets `.json` existants restent compatibles ; Firebase (compte Google + Firestore) et l'installation en application (PWA) sont conservés.

## Version 3 — Mode Architecte
Bouton 🪚 Menuiserie ⇄ 🏠 Architecte (touche **M**) : chaque mode a sa propre pièce, ses meubles et son thème de couleurs (orange en Menuiserie, graphite et vert émeraude en Architecte).

- **Pièce** : 4 murs extérieurs (suivent les dimensions de la pièce), portes, fenêtres et baies qui percent le mur et le suivent quand on le déplace. Outil **▭ Mur** (touche **W**) pour tracer des cloisons.
- **Meubles** : bibliothèque salon, cuisine, chambre, bureau, salle de bain et déco. On déplace et on redimensionne le meuble entier (L/P/H), sans passer par les planches.
- **Meubles de menuiserie** : « 🏠 Ajouter à la pièce » depuis l'atelier ; la copie se met à jour si l'original change, « 🪚 Ouvrir dans l'atelier » pour le modifier.
- **Alerte de débordement** : le total indique quels meubles sortent de la pièce (noms cliquables pour les sélectionner).
- **Placement automatique** (bouton **✨ Placer auto**, touche **A**) : meubles contre les murs, coins, canapé face à la télé, chaises autour des tables, portes et passages dégagés ; 🔒 pour verrouiller un meuble ; annulable.
- **Distances aux murs en direct** : en sélectionnant un objet, distances gauche / droite / haut / bas affichées sur le plan 2D, en flèches roses en 3D et dans le panneau, mises à jour pendant le déplacement.
- **3D** : les murs gênants sont masqués ou coupés selon la caméra (bouton « Murs »).
- Les projets `.json` existants restent compatibles (la partie Architecte est stockée à part).
- **Règles de placement** (panneau de droite, rien de sélectionné) : « A à côté de B », « A loin de B », « A face à B », « A contre le mur nord/sud/est/ouest ». Chaque clic sur « Placer » propose une **autre variante** (1 = la meilleure ; ◀ ▶ pour naviguer), en respectant les règles ; le message indique si une règle n'a pas pu être respectée. Les règles sont sauvegardées avec le projet.

## Modèles 3D — mode Architecte

Les meubles de l'Architecte utilisent le pack de modèles 3D CC0 « atelion_assets v3 » (style low-poly arrondi ; géométrie compressée, lue directement par l'appli), chargés à la demande depuis le dossier `models/` (fichiers .glb, mis en cache par le service worker). Chaque meuble démarre à sa taille réelle ; le modèle est mis à l'échelle largeur × hauteur × profondeur. Catégorie « Chauffage » : cheminée, poêle à bois, poêle à granulés, radiateur. Les murs, portes, fenêtres et baies restent générés par l'appli. Le rendu 3D est harmonisé entre les deux modes (contours discrets). Les formes paramétriques de la Menuiserie restent construites panneau par panneau : en Architecte, les formes de l'atelier (table, chaise, placard…) sont remplacées dans la bibliothèque par leur version modèle 3D.

## Projets séparés : Menuiserie / Architecte

Chaque mode a son propre projet : son nom, sa sauvegarde dans le navigateur, son fichier `.json` et son document cloud (`kind: atelier` ou `archi`). Le bouton « Nouveau » ne remet à zéro que le mode actif. La fenêtre cloud liste les projets en deux groupes ; les anciens projets (les deux modes ensemble) apparaissent dans « Anciens projets » et se rouvrent comme avant.

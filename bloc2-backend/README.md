# Bloc 2 - Back-office Wakdo (le "zinc")

Le serveur HTTP qui gere :
- l'API consommee par la borne (`/api/carte` et `/api/poser`)
- les ecrans staff dans `/zinc/*` (cuisine + comptoir)

Stack : **Node.js 20 / Express / mysql2 / bcrypt**. POO en classes ES6 avec
heritage (classe mere abstraite + 3 entites concretes).

## Pourquoi Node et pas PHP

J'etais plus a l'aise avec Node, et le sujet laissait le choix. J'utilise
Express pour le routage, mysql2 avec des placeholders `?` pour les prepared
statements, et bcrypt pour les mots de passe.

## Architecture du dossier

```
bloc2-backend/
├─ schema.sql           la base : 4 tables + 9 produits seed
├─ package.json
├─ app.js               point d'entree (Express + routes)
├─ comptes.js           script pour creer les 3 comptes de demo
├─ modeles/             les classes du modele
│  ├─ Cnx.js            le pool mysql2 + helpers lire / ecrire
│  ├─ Squelette.js      classe abstraite mere (recuperer, trouver, defaire)
│  ├─ Produit.js        un element de la carte (extends Squelette)
│  ├─ Bon.js            une commande + cycle de phase (extends Squelette)
│  └─ Membre.js         un compte staff + bcrypt (extends Squelette)
├─ pages/               vues HTML rendues server-side (1 fichier par ecran)
│  ├─ _base.js          le gabarit commun + helper esc()
│  ├─ connexion.js
│  ├─ bord.js
│  ├─ cuisine.js
│  └─ comptoir.js
├─ tests/               tests unitaires (node:test)
│  └─ bon.test.js
└─ asset/
   └─ style-zinc.css    style des pages staff
```

## Le modele

J'ai fait une classe abstraite `Squelette` qui factorise les operations qui
revenaient partout : `recuperer()` (lister tout), `trouver(id)` et `defaire()`.
Chaque enfant definit son getter `table` statique. Pour le save (que j'ai
appele `noter()`) je l'ai laisse a chaque enfant parce que les colonnes
ne sont pas pareilles - faire un truc generique en boucle sur Object.keys
serait sale a debugger.

Les 3 entites :
- `Produit` : la carte + `carte()` / `parSection()`
- `Bon` : un ticket client + `pourCuisine()` / `pourComptoir()` / `glisser(vers)` / `ajouterLigne()`
- `Membre` : un compte staff + `ouvrirSession(pseudo, mdp)` + `sceller(clair)` (bcrypt)

## Cycle d'un bon

```
posee  ->  fabrication  ->  annoncee  ->  ramassee
  ^             ^               ^            ^
  |             |               |            |
borne     cuisine clique   cuisine     comptoir
                            clique      clique
```

Quand le bon passe a `ramassee` on stamp `cloturee_le = NOW()` dans la meme
requete.

## Securite

- mots de passe en bcrypt (10 rounds via Membre.sceller)
- prepared statements partout (placeholders `?` mysql2)
- session Express avec cookies `httpOnly + sameSite=lax + secure` en prod
- `req.session.regenerate()` apres connexion (anti session fixation)
- middleware `exigeProfil(...roles)` sur chaque route a risque
- la creation d'un bon dans `/api/poser` est en transaction (sinon en cas
  de plantage on aurait un bon vide en base)

## Routes

### API publique (consommee par la borne)
- `GET  /api/carte` (option `?section=burgers`)
- `POST /api/poser` (body JSON `{ rappel, formule, addition, lignes:[...] }`)

### Zinc (staff, avec session)
- `GET  /zinc/connexion` / `POST /zinc/connexion`
- `GET  /zinc/sortie`
- `GET  /zinc/bord`
- `GET  /zinc/cuisine` + `POST /zinc/cuisine/glisser` (admin, cuisine)
- `GET  /zinc/comptoir` + `POST /zinc/comptoir/ramasser` (admin, comptoir)

## Lancer en local (sans Docker)

```bash
mysql -u root -p < schema.sql
cp .env.example .env       # remplir
npm install
npm run comptes            # cree admin/cuisine/comptoir (mdp wakdo123)
npm start                  # ou npm run dev (auto reload)
```

Puis : http://localhost:8000/zinc/connexion

## Comptes de demo

| Pseudo   | Mot de passe | Profil   |
| -------- | ------------ | -------- |
| admin    | wakdo123     | admin    |
| cuisine  | wakdo123     | cuisine  |
| comptoir | wakdo123     | comptoir |

## Tests

```bash
npm test
```

(4 tests sur le cycle des phases d'un bon, j'ai pas mis de couverture sur tout)

## A finir si j'ai le temps

- un ecran historique des bons ramasses du jour
- des tests sur l'API (supertest)
- ajouter un CSRF token sur les forms POST des ecrans cuisine/comptoir

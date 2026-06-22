# Wakdo - projet fin de formation

Mon projet pour la certification : une borne tactile de commande pour le
fast-food Wakdo, plus un petit back-office (que j'ai appele "zinc") pour
le personnel cuisine et comptoir. Le tout conteneurise pour la prod.

## Decoupage

3 blocs (j'ai prefere bien faire 3 blocs solides plutot que 4 bacles) :

- **`bloc1-frontend/`** : la borne client (HTML + CSS + JS vanilla)
- **`bloc2-backend/`** : le back-office en Node.js (Express + mysql2 + bcrypt)
- **`bloc5-devops/`** : Docker Compose + pipeline GitHub Actions

Chaque bloc a son propre README avec plus de details.

## Identite

- police : **Schibsted Grotesk**
- palette : grenat `#7a1f3d`, sauge `#9caf88`, creme `#f4efe9`

## Pour tout lancer (Docker)

```bash
cd bloc5-devops
cp .env.example .env       # mettre des vrais mots de passe
docker compose up -d --build
```

Puis :
- borne : http://localhost/
- back-office : http://localhost/zinc/connexion

Au premier `up` la base est creee a partir de `bloc2-backend/schema.sql`.
Pour creer les 3 comptes de demo il faut lancer le script une fois :

```bash
docker compose exec back node comptes.js
```

## Comptes de demo

Mot de passe commun : `wakdo123`

- `admin` - acces a tout
- `cuisine` - ecran cuisine uniquement
- `comptoir` - ecran comptoir uniquement

## A finir si j'ai le temps

- HTTPS via Caddy (sur ma todo apres la soutenance)
- un vrai deploy SSH dans la CI (la c'est juste un upload d'artifact)
- un ecran "historique" des bons ramasses du jour

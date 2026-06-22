# Bloc 5 - DevOps

La mise en prod : tout conteneurise avec Docker Compose + un pipeline CI sur
GitHub Actions.

## Schema

```
            navigateur client
                  |
                  v  :80
          +----------------+
          |  proxy (nginx) |  reverse proxy + borne (bloc 1)
          +-------+--------+
                  |
                  v  :8000
          +----------------+
          |   back (Node)  |  Express + sessions (bloc 2)
          +-------+--------+
                  |
                  v  :3306
          +----------------+
          | bdd (MySQL 8)  |  volume zinc_storage
          +----------------+
```

Reseau Docker dedie : `zinc_net`. Un seul port expose sur l'hote (80).

## Les routes nginx

- `/`         -> borne (statique)
- `/api/*`    -> back Node (consomme par la borne)
- `/zinc/*`   -> back Node (pages staff avec session)

## Securite

- conteneurs en user non-root :
  - back Node : `barman` (uid 3500)
  - proxy nginx : `barman` (uid 3501)
- secrets via `.env` (jamais commit, `.gitignore` racine + `.env.example`)
- entetes nginx : X-Frame-Options SAMEORIGIN, X-Content-Type-Options nosniff,
  Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy
  (geolocation/microphone/camera bloquees), `server_tokens off`
- healthcheck MySQL + `depends_on: condition: service_healthy` pour ordre
  de demarrage
- la bdd n'est pas exposee sur l'hote
- `NODE_ENV=production` -> `cookie.secure = true`

## Pipeline CI (`.github/workflows/ci.yml`)

3 jobs (j'ai pas mis de rollback, c'etait trop complique pour ma 1ere CI) :

1. **valider** : verif syntaxe JS du back, presence d'`index.html`, tests
   unitaires natifs (`node --test`), chargement du `schema.sql` sur un
   MySQL en service avec verif des tables principales
2. **build** : `docker compose build` des 2 images
3. **publier** : sur tag `v*`, enregistre le SHA dans un artifact (le vrai
   job ssh est en commentaire en attendant un serveur de prod)

## Lancer en local

```bash
cp .env.example .env
docker compose up -d --build
docker compose logs -f back
```

Puis :
- borne : http://localhost/
- staff (zinc) : http://localhost/zinc/connexion

Pour creer les 3 comptes de demo (1 seule fois apres le premier `up`) :

```bash
docker compose exec back node comptes.js
```

## Variables d'env attendues

| Variable        | Exemple        |
| --------------- | -------------- |
| DB_ROOT         | un_root_solide |
| DB_NAME         | wakdo_zinc     |
| DB_USER         | wakdo          |
| DB_PASS         | mdp_user       |
| SESSION_SECRET  | chaine_longue_aleatoire |

## Couper proprement

```bash
docker compose down            # garde les donnees
docker compose down -v         # efface aussi le volume
```

## A finir

- vrai deploy SSH dans la CI
- un job rollback en cas d'echec
- HTTPS via Caddy ou letsencrypt

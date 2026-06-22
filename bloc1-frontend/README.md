# Bloc 1 - Borne client

L'interface de la borne : c'est l'ecran ou les clients passent leur commande.
HTML + CSS + JS vanilla (pas de framework). Catalogue dans `data/` (json + images).

## Parcours

1. accueil : sur place ou a emporter
2. ecran principal : colonne sections a gauche, vitrine produits au centre
3. si "menus" : fenetre de composition (burger + accompagnement + boisson +
   sauce facultative, option grande taille +0,50 €)
4. sinon : ajout direct au chariot
5. chariot modifiable (retirer une ligne)
6. validation : saisie d'un numero d'appel (1 a 999)
7. ticket : numero, mode, detail, total, attente

## Organisation

```
bloc1-frontend/
├─ index.html      tous les ecrans
├─ css/style.css   le style (grenat/sauge/creme, Schibsted Grotesk)
├─ js/app.js       toute la logique
└─ data/
   ├─ categories.json
   ├─ produits.json
   └─ images/      visuels des produits
```

## Lien avec le bloc 2

A la validation la borne envoie un POST JSON sur `/api/poser` (le back du
bloc 2). Si l'API n'est pas joignable (test sans bdd) le ticket s'affiche
quand meme pour ne pas bloquer la demo.

## Lancer en local (sans bloc 2)

```bash
python -m http.server 8080
```

Puis : http://localhost:8080/

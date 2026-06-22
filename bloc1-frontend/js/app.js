// Wakdo - comportement de l'écran de commande (panier, menus, ticket)
// Brandon

const URL_BON = '/api/poser';
const SUPPLEMENT_GRANDE = 0.5;

let listeRubriques = [];
let catalogue = {};
let rubriqueOuverte = 'menus';
let chariot = [];
let modeService = '';
let menuEnCompose = null;
let selections = { accompagnement: null, boisson: null, sauce: null };

document.addEventListener('DOMContentLoaded', () => {
    chargerRubriques();
    chargerCatalogue();
});

function chargerRubriques() {
    fetch('data/categories.json')
        .then(reponse => {
            if (!reponse.ok) throw new Error('chargement des rubriques impossible');
            return reponse.json();
        })
        .then(donnees => { listeRubriques = donnees; })
        .catch(() => { listeRubriques = []; });
}

function chargerCatalogue() {
    fetch('data/produits.json')
        .then(reponse => {
            if (!reponse.ok) throw new Error('chargement du catalogue impossible');
            return reponse.json();
        })
        .then(donnees => { catalogue = donnees; })
        .catch(() => { catalogue = {}; });
}

window.demarrer = function (mode) {
    modeService = mode;
    document.getElementById('accueil').hidden = true;
    document.getElementById('tete').hidden = false;
    document.getElementById('zone').hidden = false;
    document.getElementById('teteMode').textContent = libelleMode(mode);
    peindreColonne();
    peindreEtal('menus');
};

function libelleMode(mode) {
    return mode === 'sur_place' ? '🍽️ Sur place' : '🥡 À emporter';
}

function peindreColonne() {
    const colonne = document.getElementById('colonne');
    colonne.innerHTML = '';
    listeRubriques.forEach(rub => {
        const bouton = document.createElement('button');
        bouton.className = rub.title === rubriqueOuverte ? 'rubrique active' : 'rubrique';
        bouton.innerHTML = `<img src="data/images${rub.image}" alt="" onerror="this.style.display='none'"><span>${majuscule(rub.title)}</span>`;
        bouton.addEventListener('click', () => peindreEtal(rub.title));
        colonne.appendChild(bouton);
    });
}

function peindreEtal(cle) {
    rubriqueOuverte = cle;
    peindreColonne();
    document.getElementById('vitrineTitre').textContent = majuscule(cle);
    const mosaique = document.getElementById('mosaique');
    mosaique.innerHTML = '';
    const produits = catalogue[cle] || [];
    produits.forEach(produit => mosaique.appendChild(construireCarte(produit, cle)));
}

function construireCarte(produit, cle) {
    const carte = document.createElement('article');
    carte.className = 'carte';
    carte.innerHTML = `
        <div class="carte-image">
            <img src="data/images${produit.image}" alt="${produit.nom}" onerror="this.style.opacity='0'">
        </div>
        <div class="carte-bas">
            <p class="carte-nom">${produit.nom}</p>
            <p class="carte-prix">${produit.prix.toFixed(2)} €</p>
        </div>`;
    const action = document.createElement('button');
    action.className = 'carte-action';
    if (cle === 'menus') {
        action.textContent = 'Composer';
        action.addEventListener('click', () => ouvrirCompose(produit));
    } else {
        action.textContent = 'Ajouter';
        action.addEventListener('click', () => ajouterArticle(produit));
    }
    carte.querySelector('.carte-bas').appendChild(action);
    return carte;
}

function ajouterArticle(produit) {
    chariot.push({ libelle: produit.nom, prix: produit.prix, quantite: 1 });
    rafraichirPlateau();
    ouvrirPlateau();
}

function ouvrirCompose(menu) {
    menuEnCompose = menu;
    selections = { accompagnement: null, boisson: null, sauce: null };
    document.getElementById('composeGrande').checked = false;
    document.getElementById('composeTitre').textContent = menu.nom;
    const corps = document.getElementById('composeCorps');
    corps.innerHTML = '';
    corps.appendChild(blocSelection('accompagnement', 'Accompagnement', catalogue.frites || []));
    corps.appendChild(blocSelection('boisson', 'Boisson', catalogue.boissons || []));
    corps.appendChild(blocSelection('sauce', 'Sauce', catalogue.sauces || []));
    document.getElementById('voileCompose').hidden = false;
}

function blocSelection(type, titre, produits) {
    const bloc = document.createElement('div');
    bloc.className = 'compose-bloc';
    bloc.innerHTML = `<h3>${titre}</h3>`;
    produits.forEach(produit => {
        const choix = document.createElement('span');
        choix.className = 'compose-choix';
        choix.textContent = `${produit.nom} · ${produit.prix.toFixed(2)} €`;
        choix.addEventListener('click', () => {
            bloc.querySelectorAll('.compose-choix').forEach(c => c.classList.remove('retenu'));
            choix.classList.add('retenu');
            selections[type] = produit;
        });
        bloc.appendChild(choix);
    });
    return bloc;
}

window.validerCompose = function () {
    if (!selections.accompagnement || !selections.boisson) {
        alert('Choisissez au moins un accompagnement et une boisson.');
        return;
    }
    let prix = menuEnCompose.prix + selections.accompagnement.prix + selections.boisson.prix;
    if (selections.sauce) prix += selections.sauce.prix;

    const grande = document.getElementById('composeGrande').checked;
    if (grande) prix += SUPPLEMENT_GRANDE;

    const morceaux = [selections.accompagnement.nom, selections.boisson.nom];
    if (selections.sauce) morceaux.push(selections.sauce.nom);
    if (grande) morceaux.push('grande taille');
    const libelle = `${menuEnCompose.nom} (${morceaux.join(', ')})`;

    chariot.push({ libelle: libelle, prix: prix, quantite: 1 });
    rafraichirPlateau();
    fermerCompose();
    ouvrirPlateau();
};

window.fermerCompose = function () { document.getElementById('voileCompose').hidden = true; };

function rafraichirPlateau() {
    const ul = document.getElementById('chariotLignes');
    ul.innerHTML = '';
    chariot.forEach((ligne, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span class="ligne-nom">${ligne.libelle}</span>
            <span>${(ligne.prix * ligne.quantite).toFixed(2)} €
                <button class="ligne-retirer" onclick="retirer(${index})" aria-label="Retirer">×</button>
            </span>`;
        ul.appendChild(li);
    });
    document.getElementById('chariotTotal').textContent = totalPlateau().toFixed(2);
    document.getElementById('compteur').textContent = chariot.length;
}

window.retirer = function (index) {
    chariot.splice(index, 1);
    rafraichirPlateau();
};

function totalPlateau() {
    return chariot.reduce((somme, ligne) => somme + ligne.prix * ligne.quantite, 0);
}

window.ouvrirPlateau = function () { document.getElementById('chariot').hidden = false; };
window.fermerPlateau = function () { document.getElementById('chariot').hidden = true; };

window.ouvrirNumero = function () {
    if (chariot.length === 0) {
        alert('Votre chariot est encore vide.');
        return;
    }
    document.getElementById('voileNumero').hidden = false;
};
window.fermerNumero = function () { document.getElementById('voileNumero').hidden = true; };

window.envoyerCommande = function () {
    const champ = document.getElementById('champNumero');
    const numero = parseInt(champ.value, 10);
    if (!numero || numero < 1 || numero > 999) {
        document.getElementById('souciNumero').hidden = false;
        return;
    }
    document.getElementById('souciNumero').hidden = true;

    const total = totalPlateau();
    const corps = {
        rappel: numero,
        formule: modeService === 'emporter' ? 'emporter' : 'sur_place',
        addition: total,
        lignes: chariot.map(ligne => ({
            intitule: ligne.libelle,
            prix: ligne.prix,
            quantite: ligne.quantite
        }))
    };

    fetch(URL_BON, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corps)
    })
        .then(reponse => reponse.json())
        .then(() => aftuilerTicket(numero, total))
        .catch(() => aftuilerTicket(numero, total));
};

function aftuilerTicket(numero, total) {
    document.getElementById('voileNumero').hidden = true;
    document.getElementById('ticketNumero').textContent = numero;
    document.getElementById('ticketMode').textContent = libelleMode(modeService);
    const ul = document.getElementById('ticketLignes');
    ul.innerHTML = '';
    chariot.forEach(ligne => {
        const li = document.createElement('li');
        li.textContent = `${ligne.libelle} × ${ligne.quantite}`;
        ul.appendChild(li);
    });
    document.getElementById('ticketTotal').textContent = `Total : ${total.toFixed(2)} €`;
    const attente = Math.floor(Math.random() * 12) + 4;
    document.getElementById('ticketAttente').textContent = `Temps d'attente estimé : ${attente} min`;
    document.getElementById('voileTicket').hidden = false;
}

window.recommencer = function () {
    chariot = [];
    modeService = '';
    rubriqueOuverte = 'menus';
    rafraichirPlateau();
    document.getElementById('voileTicket').hidden = true;
    document.getElementById('chariot').hidden = true;
    document.getElementById('tete').hidden = true;
    document.getElementById('zone').hidden = true;
    document.getElementById('accueil').hidden = false;
};

function majuscule(mot) {
    return mot.charAt(0).toUpperCase() + mot.slice(1);
}

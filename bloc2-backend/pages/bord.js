import { esc, gabarit } from './_base.js';

export function rendre(pseudo, profil) {
    const lienCuisine  = (profil === 'admin' || profil === 'cuisine')
        ? `<li><a href="/zinc/cuisine">Ecran cuisine</a></li>` : '';
    const lienComptoir = (profil === 'admin' || profil === 'comptoir')
        ? `<li><a href="/zinc/comptoir">Ecran comptoir</a></li>` : '';

    return gabarit('Tableau de bord', `
<header class="ruban">
    <h1>Wakdo zinc</h1>
    <nav>
        <span>${esc(pseudo)} (${esc(profil)})</span>
        <a href="/zinc/sortie">Se deconnecter</a>
    </nav>
</header>
<main class="zone">
    <h2>Que veux-tu faire ?</h2>
    <ul class="liens">
        ${lienCuisine}
        ${lienComptoir}
    </ul>
</main>`);
}

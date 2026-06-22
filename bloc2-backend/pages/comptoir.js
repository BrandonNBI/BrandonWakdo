import { esc, gabarit } from './_base.js';

export function rendre(pseudo, bons) {
    const lignes = bons.map(b => `
<li>
    <strong>Rappel ${esc(b.rappel)}</strong>
    - ${b.formule === 'sur_place' ? 'sur place' : 'a emporter'}
    - ${Number(b.addition).toFixed(2)} €
    <form method="post" action="/zinc/comptoir/ramasser" style="display:inline">
        <input type="hidden" name="id" value="${esc(b.id)}">
        <button>Remettre</button>
    </form>
</li>`).join('');

    return gabarit('Comptoir', `
<header class="ruban">
    <h1>Comptoir</h1>
    <nav><a href="/zinc/bord">retour</a> | <span>${esc(pseudo)}</span></nav>
</header>
<main class="zone">
    <p>${bons.length} bon${bons.length > 1 ? 's' : ''} a remettre</p>
    <ul class="liste-bons">${lignes || "<li>rien a remettre pour l'instant</li>"}</ul>
</main>`);
}

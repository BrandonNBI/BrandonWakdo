import { esc, gabarit } from './_base.js';

export function rendre(pseudo, bons) {
    const lignes = bons.map(b => {
        const detail = (b.detail || []).map(l =>
            `<li>${esc(l.intitule)} x${esc(l.quantite)} - ${Number(l.prix).toFixed(2)} €</li>`
        ).join('');
        const action = b.phase === 'posee'
            ? `<button name="vers" value="fabrication">Commencer</button>`
            : `<button name="vers" value="annoncee">Annoncer</button>`;
        return `
<tr>
    <td>#${esc(b.id)}</td>
    <td><strong>${esc(b.rappel)}</strong></td>
    <td>${esc(b.phase)}</td>
    <td><ul class="sous-lignes">${detail}</ul></td>
    <td>
        <form method="post" action="/zinc/cuisine/glisser">
            <input type="hidden" name="id" value="${esc(b.id)}">
            ${action}
        </form>
    </td>
</tr>`;
    }).join('');

    return gabarit('Cuisine', `
<header class="ruban">
    <h1>Cuisine</h1>
    <nav><a href="/zinc/bord">retour</a> | <span>${esc(pseudo)}</span></nav>
</header>
<main class="zone">
    <p>${bons.length} bon${bons.length > 1 ? 's' : ''} en cours</p>
    <table class="tableau">
        <thead><tr><th>#</th><th>Rappel</th><th>Phase</th><th>Detail</th><th></th></tr></thead>
        <tbody>${lignes || '<tr><td colspan="5">rien a traiter</td></tr>'}</tbody>
    </table>
</main>`);
}

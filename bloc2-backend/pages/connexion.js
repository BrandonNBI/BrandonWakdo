import { esc, gabarit } from './_base.js';

export function rendre(messageErreur = null) {
    const alerte = messageErreur
        ? `<p class="erreur" role="alert">${esc(messageErreur)}</p>`
        : '';
    return gabarit('Connexion', `
<main class="entree">
    <div class="carte-entree">
        <p class="enseigne">Wakdo</p>
        <h1>Acces zinc</h1>
        ${alerte}
        <form method="post" action="/zinc/connexion">
            <label>Pseudo
                <input type="text" name="pseudo" autocomplete="username" required autofocus>
            </label>
            <label>Mot de passe
                <input type="password" name="mdp" autocomplete="current-password" required>
            </label>
            <button type="submit">Entrer</button>
        </form>
        <p class="aide-demo">Demo (mdp <code>wakdo123</code>) :
            <code>admin</code>, <code>cuisine</code>, <code>comptoir</code></p>
    </div>
</main>`);
}

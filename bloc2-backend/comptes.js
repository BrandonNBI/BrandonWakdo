// comptes.js - cree ou met a jour les 3 comptes de demo
// mdp commun : wakdo123 (bcrypt 10 rounds au moment de l'insert)
// usage : node comptes.js  (ou npm run comptes)

import { Cnx } from './modeles/Cnx.js';
import { Membre } from './modeles/Membre.js';

const ROLES = [
    { pseudo: 'admin',    profil: 'admin' },
    { pseudo: 'cuisine',  profil: 'cuisine' },
    { pseudo: 'comptoir', profil: 'comptoir' }
];

const MDP = 'wakdo123';

async function main() {
    const sceau = await Membre.sceller(MDP);

    for (const c of ROLES) {
        await Cnx.ecrire(
            `INSERT INTO membre (pseudo, sceau, profil)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE sceau = VALUES(sceau), profil = VALUES(profil)`,
            [c.pseudo, sceau, c.profil]
        );
        console.log(`> compte pret : ${c.pseudo} (${c.profil})`);
    }
    console.log(`mdp commun : ${MDP}`);
    process.exit(0);
}

main().catch(e => { console.error('erreur :', e.message); process.exit(1); });

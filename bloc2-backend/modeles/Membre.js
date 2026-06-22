// Membre.js - un compte du personnel
// profil : admin (acces a tout), cuisine, comptoir
// mot de passe stocke en bcrypt dans la colonne sceau

import { Cnx } from './Cnx.js';
import { Squelette } from './Squelette.js';
import bcrypt from 'bcrypt';

export class Membre extends Squelette {

    static get table() { return 'membre'; }

    static async parPseudo(pseudo) {
        const rows = await Cnx.lire(
            'SELECT * FROM membre WHERE pseudo = ? LIMIT 1', [pseudo]
        );
        return rows[0] || null;
    }

    // valide pseudo + mdp clair, renvoie la ligne ou null
    static async ouvrirSession(pseudo, clair) {
        const m = await Membre.parPseudo(pseudo);
        if (!m) return null;
        const ok = await bcrypt.compare(clair, m.sceau);
        return ok ? m : null;
    }

    static async sceller(clair) {
        return bcrypt.hash(clair, 10);
    }

    async noter() {
        if (this.id) {
            await Cnx.ecrire(
                'UPDATE membre SET pseudo=?, sceau=?, profil=? WHERE id=?',
                [this.pseudo, this.sceau, this.profil, this.id]
            );
        } else {
            const r = await Cnx.ecrire(
                'INSERT INTO membre (pseudo, sceau, profil) VALUES (?, ?, ?)',
                [this.pseudo, this.sceau, this.profil]
            );
            this.id = r.insertId;
        }
        return this.id;
    }
}

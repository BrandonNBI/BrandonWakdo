// Bon.js - une commande (bon de commande)
// cycle : posee -> fabrication -> annoncee -> ramassee

import { Cnx } from './Cnx.js';
import { Squelette } from './Squelette.js';

const PHASES = ['posee', 'fabrication', 'annoncee', 'ramassee'];

export class Bon extends Squelette {

    static get table() { return 'bon'; }

    static get phases() { return [...PHASES]; }

    // bons a traiter cote cuisine (poses + en fabrication)
    static async pourCuisine() {
        return Cnx.lire(
            `SELECT * FROM bon
             WHERE phase IN ('posee','fabrication')
             ORDER BY posee_le ASC`
        );
    }

    // bons annonces, prets a etre remis au comptoir
    static async pourComptoir() {
        return Cnx.lire(
            `SELECT * FROM bon
             WHERE phase = 'annoncee'
             ORDER BY posee_le ASC`
        );
    }

    static async lignes(bonId) {
        return Cnx.lire(
            'SELECT intitule, prix, quantite FROM bon_ligne WHERE bon_id = ?',
            [bonId]
        );
    }

    async noter() {
        if (this.id) {
            await Cnx.ecrire(
                `UPDATE bon SET rappel=?, formule=?, addition=?, phase=?
                 WHERE id=?`,
                [this.rappel, this.formule, this.addition, this.phase, this.id]
            );
        } else {
            const r = await Cnx.ecrire(
                `INSERT INTO bon (rappel, formule, addition, phase)
                 VALUES (?, ?, ?, ?)`,
                [this.rappel, this.formule, this.addition, this.phase || 'posee']
            );
            this.id = r.insertId;
        }
        return this.id;
    }

    // fait avancer le bon dans son cycle
    // ramassee -> on stamp cloturee_le
    async glisser(vers) {
        if (!PHASES.includes(vers)) return;
        if (vers === 'ramassee') {
            await Cnx.ecrire(
                'UPDATE bon SET phase = ?, cloturee_le = NOW() WHERE id = ?',
                [vers, this.id]
            );
        } else {
            await Cnx.ecrire('UPDATE bon SET phase = ? WHERE id = ?', [vers, this.id]);
        }
        this.phase = vers;
    }

    static async ajouterLigne(bonId, intitule, prix, quantite = 1) {
        await Cnx.ecrire(
            'INSERT INTO bon_ligne (bon_id, intitule, prix, quantite) VALUES (?, ?, ?, ?)',
            [bonId, intitule, prix, quantite]
        );
    }
}

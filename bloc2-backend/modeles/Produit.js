// Produit.js - un element de la carte (menu, burger, frite, sauce...)

import { Cnx } from './Cnx.js';
import { Squelette } from './Squelette.js';

export class Produit extends Squelette {

    static get table() { return 'produit'; }

    // toute la carte active, range par section + intitule
    static async carte() {
        return Cnx.lire(
            `SELECT id, intitule, section, tarif, cliche
             FROM produit
             WHERE actif = 1
             ORDER BY section, intitule`
        );
    }

    // filtre par section (?section=burgers)
    static async parSection(section) {
        return Cnx.lire(
            `SELECT id, intitule, section, tarif, cliche
             FROM produit
             WHERE section = ? AND actif = 1
             ORDER BY intitule`,
            [section]
        );
    }

    async noter() {
        if (this.id) {
            await Cnx.ecrire(
                `UPDATE produit SET intitule=?, section=?, tarif=?, cliche=?, actif=?
                 WHERE id=?`,
                [this.intitule, this.section, this.tarif, this.cliche, this.actif ?? 1, this.id]
            );
        } else {
            const r = await Cnx.ecrire(
                `INSERT INTO produit (intitule, section, tarif, cliche, actif)
                 VALUES (?, ?, ?, ?, ?)`,
                [this.intitule, this.section, this.tarif, this.cliche ?? null, this.actif ?? 1]
            );
            this.id = r.insertId;
        }
        return this.id;
    }
}

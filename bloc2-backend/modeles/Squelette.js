// Squelette.js - classe mere abstraite
// regroupe les 2 operations qu'on retrouve partout : recuperer tout et
// trouver par id. La methode noter (le INSERT/UPDATE) est laissee a chaque
// fille parce que les colonnes ne sont jamais les memes
// (faire un truc generique en boucle sur Object.keys c'est sale a debugger).

import { Cnx } from './Cnx.js';

export class Squelette {

    // chaque enfant redefinit sa table dans ce getter statique
    static get table() {
        throw new Error('chaque modele doit declarer son getter "table"');
    }

    constructor(donnees = {}) {
        Object.assign(this, donnees);
    }

    static async recuperer() {
        return Cnx.lire(`SELECT * FROM ${this.table}`);
    }

    static async trouver(id) {
        const rows = await Cnx.lire(`SELECT * FROM ${this.table} WHERE id = ?`, [id]);
        return rows[0] || null;
    }

    async defaire() {
        if (!this.id) return;
        await Cnx.ecrire(`DELETE FROM ${this.constructor.table} WHERE id = ?`, [this.id]);
    }
}

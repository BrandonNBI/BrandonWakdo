// Cnx.js - le pool de connexions MySQL (singleton)
// pas envie de creer une nouvelle co a chaque requete, donc je garde un pool
// partage. C'est pas un vrai singleton avec un constructor prive, juste une
// variable de module qu'on initialise une fois.

import mysql from 'mysql2/promise';

let pool = null;

export class Cnx {

    static piscine() {
        if (pool === null) {
            pool = mysql.createPool({
                host:     process.env.DB_HOTE || '127.0.0.1',
                port:     Number(process.env.DB_PORT) || 3306,
                user:     process.env.DB_USER || 'root',
                password: process.env.DB_PASS || '',
                database: process.env.DB_NAME || 'wakdo_zinc',
                connectionLimit: 10
            });
        }
        return pool;
    }

    // raccourci execute + return des lignes (SELECT)
    static async lire(sql, params = []) {
        const [rows] = await Cnx.piscine().execute(sql, params);
        return rows;
    }

    // raccourci execute + return du result (INSERT/UPDATE/DELETE, donne insertId etc)
    static async ecrire(sql, params = []) {
        const [r] = await Cnx.piscine().execute(sql, params);
        return r;
    }
}

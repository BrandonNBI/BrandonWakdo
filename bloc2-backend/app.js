// app.js - serveur Express, point d'entree
// expose /api/carte + /api/poser (consommes par la borne)
// et /zinc/* (pages staff avec session)

import express from 'express';
import session from 'express-session';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { Cnx } from './modeles/Cnx.js';
import { Produit } from './modeles/Produit.js';
import { Bon } from './modeles/Bon.js';
import { Membre } from './modeles/Membre.js';

import * as pageConnexion from './pages/connexion.js';
import * as pageBord      from './pages/bord.js';
import * as pageCuisine   from './pages/cuisine.js';
import * as pageComptoir  from './pages/comptoir.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// --- middlewares globaux ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const SECRET = process.env.SESSION_SECRET;
if (!SECRET && process.env.NODE_ENV === 'production') {
    console.error('SESSION_SECRET requis en prod, j\'arrete');
    process.exit(1);
}
app.use(session({
    secret: SECRET || 'dev-secret-a-changer',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure:   process.env.NODE_ENV === 'production'
    }
}));

// les fichiers statiques de l'espace zinc (css)
app.use('/zinc/asset', express.static(path.join(__dirname, 'asset')));

// --- helpers acces ---
function exigeSession(req, res, next) {
    if (req.session.membre_id) return next();
    return res.redirect('/zinc/connexion');
}
function exigeProfil(...profils) {
    return (req, res, next) =>
        profils.includes(req.session.profil) ? next() : res.status(403).send('acces refuse');
}

// ============================================================
//  API publique (la borne)
// ============================================================

app.get('/api/carte', async (req, res) => {
    try {
        const s = req.query.section;
        const data = s ? await Produit.parSection(s) : await Produit.carte();
        res.json(data);
    } catch (e) {
        console.error('GET /api/carte', e.message);
        res.status(500).json({ erreur: 'lecture impossible' });
    }
});

app.post('/api/poser', async (req, res) => {
    const { rappel, formule, addition, lignes } = req.body || {};

    if (!rappel || !Array.isArray(lignes) || lignes.length === 0) {
        return res.status(400).json({ erreur: 'bon invalide' });
    }

    // transaction : si une ligne foire on annule le bon entier
    const conn = await Cnx.piscine().getConnection();
    try {
        await conn.beginTransaction();

        const [res1] = await conn.execute(
            `INSERT INTO bon (rappel, formule, addition, phase)
             VALUES (?, ?, ?, 'posee')`,
            [
                Number(rappel),
                formule === 'emporter' ? 'emporter' : 'sur_place',
                Number(addition) || 0
            ]
        );
        const bonId = res1.insertId;

        for (const l of lignes) {
            await conn.execute(
                `INSERT INTO bon_ligne (bon_id, intitule, prix, quantite)
                 VALUES (?, ?, ?, ?)`,
                [
                    bonId,
                    String(l.intitule || 'article'),
                    Number(l.prix) || 0,
                    Number(l.quantite) || 1
                ]
            );
        }

        await conn.commit();
        res.status(201).json({
            ok: true,
            bon_id: bonId,
            attente_min: Math.floor(Math.random() * 8) + 5
        });
    } catch (e) {
        await conn.rollback();
        console.error('POST /api/poser', e.message);
        res.status(500).json({ erreur: 'enregistrement impossible' });
    } finally {
        conn.release();
    }
});

// ============================================================
//  Espace zinc (staff)
// ============================================================

app.get('/zinc/connexion', (req, res) => {
    res.send(pageConnexion.rendre());
});

app.post('/zinc/connexion', async (req, res) => {
    const { pseudo, mdp } = req.body || {};
    const m = await Membre.ouvrirSession(pseudo || '', mdp || '');
    if (!m) {
        return res.status(401).send(pageConnexion.rendre('Identifiants invalides.'));
    }
    // regenere l'id de session pour bloquer la session fixation
    req.session.regenerate((err) => {
        if (err) return res.status(500).send('erreur session');
        req.session.membre_id = m.id;
        req.session.pseudo    = m.pseudo;
        req.session.profil    = m.profil;
        res.redirect('/zinc/bord');
    });
});

app.get('/zinc/sortie', (req, res) => {
    req.session.destroy(() => res.redirect('/zinc/connexion'));
});

app.get('/zinc/bord', exigeSession, (req, res) => {
    res.send(pageBord.rendre(req.session.pseudo, req.session.profil));
});

app.get('/zinc/cuisine',
    exigeSession, exigeProfil('admin', 'cuisine'),
    async (req, res) => {
        const bons = await Bon.pourCuisine();
        for (const b of bons) b.detail = await Bon.lignes(b.id);
        res.send(pageCuisine.rendre(req.session.pseudo, bons));
    }
);

app.post('/zinc/cuisine/glisser',
    exigeSession, exigeProfil('admin', 'cuisine'),
    async (req, res) => {
        const ligne = await Bon.trouver(Number(req.body.id));
        if (ligne) {
            const b = new Bon(ligne);
            const vers = req.body.vers;
            if (['fabrication', 'annoncee'].includes(vers)) await b.glisser(vers);
        }
        res.redirect('/zinc/cuisine');
    }
);

app.get('/zinc/comptoir',
    exigeSession, exigeProfil('admin', 'comptoir'),
    async (req, res) => {
        const bons = await Bon.pourComptoir();
        res.send(pageComptoir.rendre(req.session.pseudo, bons));
    }
);

app.post('/zinc/comptoir/ramasser',
    exigeSession, exigeProfil('admin', 'comptoir'),
    async (req, res) => {
        const ligne = await Bon.trouver(Number(req.body.id));
        if (ligne && ligne.phase === 'annoncee') {
            const b = new Bon(ligne);
            await b.glisser('ramassee');
        }
        res.redirect('/zinc/comptoir');
    }
);

// par defaut on renvoie sur la connexion zinc
app.get('/', (req, res) => res.redirect('/zinc/connexion'));

const PORT = Number(process.env.PORT) || 8000;
app.listen(PORT, () => console.log(`back wakdo - http://localhost:${PORT}`));

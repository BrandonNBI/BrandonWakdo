-- base wakdo_zinc - brandon (bloc 2)
-- a importer : mysql -u root -p < schema.sql
-- les comptes de demo sont crees par : node comptes.js

CREATE DATABASE IF NOT EXISTS wakdo_zinc
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE wakdo_zinc;

-- comptes du personnel (3 profils : admin / cuisine / comptoir)
CREATE TABLE IF NOT EXISTS membre (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    pseudo      VARCHAR(60) NOT NULL UNIQUE,
    sceau       VARCHAR(255) NOT NULL,
    profil      ENUM('admin','cuisine','comptoir') NOT NULL,
    cree_le     DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- carte (les produits)
CREATE TABLE IF NOT EXISTS produit (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    intitule    VARCHAR(120) NOT NULL,
    section     VARCHAR(40) NOT NULL,
    tarif       DECIMAL(6,2) NOT NULL,
    cliche      VARCHAR(255),
    actif       TINYINT(1) NOT NULL DEFAULT 1,
    INDEX idx_produit_section (section)
) ENGINE=InnoDB;

-- commandes (bon de commande)
-- cycle : posee -> fabrication -> annoncee -> ramassee
CREATE TABLE IF NOT EXISTS bon (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    rappel       INT NOT NULL,
    formule      ENUM('sur_place','emporter') NOT NULL DEFAULT 'sur_place',
    addition     DECIMAL(7,2) NOT NULL,
    phase        ENUM('posee','fabrication','annoncee','ramassee') NOT NULL DEFAULT 'posee',
    posee_le     DATETIME DEFAULT CURRENT_TIMESTAMP,
    cloturee_le  DATETIME DEFAULT NULL,
    INDEX idx_bon_phase (phase)
) ENGINE=InnoDB;

-- lignes de detail
CREATE TABLE IF NOT EXISTS bon_ligne (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    bon_id      INT NOT NULL,
    intitule    VARCHAR(255) NOT NULL,
    prix        DECIMAL(6,2) NOT NULL,
    quantite    INT NOT NULL DEFAULT 1,
    CONSTRAINT fk_ligne_bon FOREIGN KEY (bon_id) REFERENCES bon(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- echantillon de carte
INSERT INTO produit (intitule, section, tarif, cliche) VALUES
    ('Menu Le 280',     'menus',           8.80, '/burgers/280.png'),
    ('Menu Big Tasty',  'menus',           10.60,'/burgers/BIG_TASTY_1_VIANDE.png'),
    ('Le 280',          'burgers',         6.80, '/burgers/280.png'),
    ('Moyenne Frite',   'frites',          2.75, '/frites/MOYENNE_FRITE.png'),
    ('Grande Frite',    'frites',          3.50, '/frites/GRANDE_FRITE.png'),
    ('Coca Cola',       'boissons',        1.90, '/boissons/coca-cola.png'),
    ('Eau minerale',    'boissons',        1.00, '/boissons/eau.png'),
    ('Classic Barbecue','sauces',          0.70, '/sauces/classic-barbecue.png'),
    ('Ketchup',         'sauces',          0.70, '/sauces/ketchup.png');

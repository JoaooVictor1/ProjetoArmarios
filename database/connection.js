const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'armarios.db'), (err) => {
    if (err) console.error('Erro ao abrir banco', err);
    else console.log('Banco SQLite conectado');
});

// CRIA TABELAS AUTOMATICAMENTE
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            usuario TEXT UNIQUE,
            senha TEXT,
            nivel TEXT DEFAULT 'user'
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS armarios (
            numero INTEGER PRIMARY KEY,
            nome TEXT,
            status TEXT DEFAULT 'livre'
        )
    `);

    // Cria 20 armários automaticamente se não existirem
    for (let i = 1; i <= 20; i++) {
        db.run(`
            INSERT OR IGNORE INTO armarios (numero, status)
            VALUES (?, 'livre')
        `, [i]);
    }
});

module.exports = db;
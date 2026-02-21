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

const bcrypt = require('bcrypt'); // se ainda não estiver no topo

const cpfAdmin = '12345678909'; // CPF válido para teste

db.get("SELECT * FROM usuarios WHERE nivel = 'admin'", async (err, row) => {
    if (err) {
        console.error("Erro ao verificar admin:", err);
        return;
    }

    if (!row) {
        const senhaHash = await bcrypt.hash('admin123', 10);

        db.run(
            `INSERT INTO usuarios (usuario, senha, nivel)
             VALUES (?, ?, ?)`,
            [cpfAdmin, senhaHash, 'admin'],
            (err) => {
                if (!err) {
                    console.log("Admin padrão (CPF) criado!");
                }
            }
        );
    }
});

module.exports = db;
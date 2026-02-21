// routes/admin.js
const express = require('express');
const router = express.Router();
const db = require('../database/connection.js');
const auth = require('../middleware/authMiddleware.js');

// Middleware que verifica se é admin
function verificarAdm(req, res, next) {
    if (req.usuario.nivel !== 'admin') {
        return res.status(403).json({ message: "Acesso negado" });
    }
    next();
}

// Dashboard: lista todos os armários
router.get('/dashboard', auth, verificarAdm, (req, res) => {
    db.all("SELECT * FROM armarios ORDER BY numero ASC", (err, rows) => {
        if (err) return res.status(500).json({ message: "Erro ao buscar armários" });

        const armarios = rows.map(row => ({
            numero: row.numero,
           status: row.status.toLowerCase(),
            usuario: row.nome || null
        }));

        res.json({ armarios });
    });
});

module.exports = router;

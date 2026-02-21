const express = require('express');
const router = express.Router();
const db = require('../database/connection.js');
const auth = require('../middleware/authMiddleware.js');

// OCUPAR
router.post('/ocupar', auth, (req, res) => {
    const { numero } = req.body;
    const nome = req.usuario.usuario;

    if (!numero || isNaN(numero))
        return res.status(400).json({ message: "Número inválido" });

    db.run(
        "UPDATE armarios SET nome = ?, status = 'ocupado' WHERE numero = ? AND status = 'livre'",
        [nome, numero],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });

            if (this.changes === 0)
                return res.status(400).json({ message: "Armário já ocupado" });

            res.json({ message: "Armário ocupado com sucesso" });
        }
    );
});

// LIBERAR (apenas quem ocupou pode liberar)

router.post('/liberar', auth, (req, res) => {
    const { numero } = req.body;
    const nome = req.usuario.usuario;
    const nivel = req.usuario.nivel; // ← importante

    if (!numero || isNaN(numero))
        return res.status(400).json({ message: "Número inválido" });

    // Se for admin → libera independente do nome
    if (nivel === 'admin') {
        db.run(
            "UPDATE armarios SET nome = NULL, status = 'livre' WHERE numero = ?",
            [numero],
            function (err) {
                if (err) return res.status(500).json({ error: err.message });

                if (this.changes === 0)
                    return res.status(404).json({ message: "Armário não encontrado" });

                return res.json({ message: "Armário liberado pelo admin" });
            }
        );
    } else {
        // Usuário comum → só libera se for dele
        db.run(
            "UPDATE armarios SET nome = NULL, status = 'livre' WHERE numero = ? AND nome = ?",
            [numero, nome],
            function (err) {
                if (err) return res.status(500).json({ error: err.message });

                if (this.changes === 0)
                    return res.status(400).json({ message: "Você não pode liberar este armário" });

                return res.json({ message: "Armário liberado com sucesso" });
            }
        );
    }
});

router.get('/', (req, res) => {
    db.all("SELECT * FROM armarios ORDER BY numero ASC", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// BUSCAR ARMÁRIO POR NÚMERO
router.get('/:numero', (req, res) => {
    const numero = req.params.numero;

    db.get(
        "SELECT * FROM armarios WHERE numero = ?",
        [numero],
        (err, row) => {
            if (err)
                return res.status(500).json({ error: err.message });

            if (!row)
                return res.status(404).json({ message: "Armário não encontrado" });

            res.json(row);
        }
    );
});

module.exports = router;
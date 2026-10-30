
const express = require('express');
const BD = require('../db');

const router = express.Router();

// Consultar estoque
router.get('/', async (req, res) => {
    try {
        const resultado = await BD.query(`
            SELECT e.id, e.produto_id, e.quantidade, p.nome AS produto_nome
            FROM estoque e
            JOIN produtos p ON p.id = e.produto_id
            ORDER BY p.nome
        `);

        res.render('estoque/listar', {
            itens: resultado.rows
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao consultar estoque.');
    }
});

// Atualizar quantidade
router.post('/:id/atualizar', async (req, res) => {
    try {
        const quantidade = Number(req.body.quantidade);

        if (!Number.isInteger(quantidade) || quantidade < 0) {
            return res.status(400).send('Informe uma quantidade inteira igual ou maior que zero.');
        }

        await BD.query(
            'UPDATE estoque SET quantidade = $1 WHERE id = $2',
            [quantidade, req.params.id]
        );

        res.redirect('/estoque');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao atualizar estoque.');
    }
});

module.exports = router;

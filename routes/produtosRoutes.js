
const express = require('express');
const BD = require('../db');

const router = express.Router();

// Listar produtos
router.get('/', async (req, res) => {
    try {
        const resultado = await BD.query(`
            SELECT p.*, c.nome AS categoria_nome
            FROM produtos p
            LEFT JOIN categorias c ON c.id = p.categoria_id
            ORDER BY p.id
        `);

        res.render('produtos/listar', {
            produtos: resultado.rows
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao listar produtos.');
    }
});

// Formulário de cadastro
router.get('/novo', async (req, res) => {
    try {
        const resultado = await BD.query(
            'SELECT * FROM categorias ORDER BY nome'
        );

        res.render('produtos/formulario', {
            categorias: resultado.rows
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar categorias.');
    }
});

// Cadastrar produto
router.post('/', async (req, res) => {
    try {
        const { nome, descricao, preco, categoria_id } = req.body;

        await BD.query(
            `INSERT INTO produtos (nome, descricao, preco, categoria_id)
             VALUES ($1, $2, $3, $4)`,
            [nome, descricao, preco, categoria_id || null]
        );

        res.redirect('/produtos');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao cadastrar produto.');
    }
});

// Excluir produto
router.post('/:id/excluir', async (req, res) => {
    try {
        await BD.query(
            'DELETE FROM produtos WHERE id = $1',
            [req.params.id]
        );

        res.redirect('/produtos');
    } catch (erro) {
        console.error(erro);
        res.status(500).send(
            'Não foi possível excluir o produto. Verifique se existe movimentação de estoque vinculada.'
        );
    }
});

module.exports = router;

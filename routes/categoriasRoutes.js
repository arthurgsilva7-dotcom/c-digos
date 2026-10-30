
const express = require('express');
const BD = require('../db');

const router = express.Router();

// Listar categorias
router.get('/', async (req, res) => {
    try {
        const resultado = await BD.query(
            'SELECT * FROM categorias ORDER BY id'
        );

        res.render('categorias/listar', {
            categorias: resultado.rows
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao listar categorias.');
    }
});

// Exibir formulário
router.get('/novo', (req, res) => {
    res.render('categorias/formulario');
});

// Cadastrar categoria
router.post('/', async (req, res) => {
    try {
        const { nome } = req.body;

        await BD.query(
            'INSERT INTO categorias (nome) VALUES ($1)',
            [nome]
        );

        res.redirect('/categorias');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao cadastrar categoria.');
    }
});

// Excluir categoria
router.post('/:id/excluir', async (req, res) => {
    try {
        await BD.query(
            'DELETE FROM categorias WHERE id = $1',
            [req.params.id]
        );

        res.redirect('/categorias');
    } catch (erro) {
        console.error(erro);
        res.status(500).send(
            'Não foi possível excluir a categoria. Verifique se ela está sendo utilizada por algum produto.'
        );
    }
});

module.exports = router;

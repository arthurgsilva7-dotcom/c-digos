
const express = require('express');
const bcrypt = require('bcrypt');
const BD = require('../db');

const router = express.Router();

// Listar usuários
router.get('/', async (req, res) => {
    try {
        const resultado = await BD.query(
            'SELECT id, nome, email, situacao FROM usuarios ORDER BY id'
        );

        res.render('usuarios/listar', {
            usuarios: resultado.rows
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao listar usuários.');
    }
});

// Exibir formulário de cadastro
router.get('/novo', (req, res) => {
    res.render('usuarios/formulario');
});

// Cadastrar usuário
router.post('/', async (req, res) => {
    try {
        const { nome, email, senha } = req.body;
        const senhaHash = await bcrypt.hash(senha, 10);

        await BD.query(
            'INSERT INTO usuarios (nome, email, senha, situacao) VALUES ($1, $2, $3, $4)',
            [nome, email, senhaHash, 1]
        );

        res.redirect('/usuarios');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao cadastrar usuário.');
    }
});

// Desativar usuário
router.post('/:id/desativar', async (req, res) => {
    try {
        if (Number(req.params.id) === req.session.usuario.id) {
            return res.status(400).send('Você não pode desativar sua própria conta.');
        }

        await BD.query(
            'UPDATE usuarios SET situacao = 0 WHERE id = $1',
            [req.params.id]
        );

        res.redirect('/usuarios');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao desativar usuário.');
    }
});

module.exports = router;

const express = require('express');
const bcrypt = require('bcrypt');
const BD = require('../db');

const router = express.Router();

// GET /login -> Exibe a página de login
router.get('/', (req, res) => {
    res.render('login', { erro: null }); // Removido o ponto de 'login.'
});

// POST /login -> Processa a autenticação
router.post('/', async (req, res) => { // Alterado de '/login.' para '/'
    try {
        const { email, senha } = req.body;

        const resultado = await BD.query(
            'SELECT id, nome, email, senha, situacao FROM usuarios WHERE email = $1',
            [email]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).render('login', {
                erro: 'E-mail ou senha inválidos.'
            });
        }

        const usuario = resultado.rows[0];

        if (usuario.situacao !== 1) {
            return res.status(403).render('login', {
                erro: 'Este usuário está inativo.'
            });
        }

        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

        if (!senhaCorreta) {
            return res.status(401).render('login', {
                erro: 'E-mail ou senha inválidos.'
            });
        }

        req.session.usuario = {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email
        };

        res.redirect('/admin');
    } catch (erro) {
        console.error('Erro no login:', erro);
        res.status(500).send('Erro interno ao realizar login.');
    }
});

router.post('/logout', (req, res) => {
    req.session.destroy((erro) => {
        if (erro) {
            return res.status(500).send('Não foi possível encerrar a sessão.');
        }

        res.clearCookie('connect.sid');
        res.redirect('/login');
    }
);
});

module.exports = router;
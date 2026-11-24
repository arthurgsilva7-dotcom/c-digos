const express = require('express');
const bcrypt = require('bcrypt');
const BD = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
    res.render('login', { erro: null });
});

router.post('/', async (req, res) => {
    try {
        const { email, senha } = req.body;

        const resultado = await BD.query(
            'SELECT id_usuario AS id, nome, email, senha, status FROM usuarios WHERE email = $1',
            [email]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).render('login', {
                erro: 'Login inválido.'
            });
        }

        const usuario = resultado.rows[0];

        if (usuario.status !== 'ativo') {
            return res.status(403).render('login', {
                erro: 'Este usuário está inativo.'
            });
        }

        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

        if (!senhaCorreta) {
            return res.status(401).render('login', {
                erro: 'Login inválido.'
            });
        }

        req.session.usuario = {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email
        };

        res.redirect('/dashboard');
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
    });
});

module.exports = router;
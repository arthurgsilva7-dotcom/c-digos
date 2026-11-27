
const express = require('express');
const bcrypt = require('bcrypt');
const BD = require('../db');

const router = express.Router();

// Listar usuários
router.get('/', async (req, res) => {
    try {
        const ordenacaoPermitida = {
            nome_az: 'nome ASC',
            nome_za: 'nome DESC',
            id_crescente: 'id_usuario ASC',
            id_decrescente: 'id_usuario DESC'
        };
        const ordenacao = ordenacaoPermitida[req.query.ordenar] || 'id_usuario ASC';
        const resultado = await BD.query(
            `SELECT id_usuario AS id, nome, email, status
             FROM usuarios
             ORDER BY ${ordenacao}`
        );

        res.render('usuarios/index', {
            usuarios: resultado.rows,
            ordenacaoSelecionada: req.query.ordenar || 'id_crescente'
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao listar usuários.');
    }
});

// Exibir formulário de cadastro
router.get('/novo', (req, res) => {
    res.render('usuarios/novo', { titulo: 'Novo usuário' });
});

// Cadastrar usuário
router.post('/', async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        if (
            typeof nome !== 'string' || !nome.trim() ||
            typeof email !== 'string' || !email.trim() ||
            typeof senha !== 'string' || !senha
        ) {
            return res.status(400).send('Nome, e-mail e senha são obrigatórios.');
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        await BD.query(
            'INSERT INTO usuarios (nome, email, senha, status) VALUES ($1, $2, $3, $4)',
            [nome.trim(), email.trim(), senhaHash, 'ativo']
        );

        res.redirect('/usuarios');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao cadastrar usuário.');
    }
});

// Exibir formulário de edição
router.get('/:id/editar', async (req, res) => {
    try {
        const resultado = await BD.query(
            'SELECT id_usuario AS id, nome, email, status FROM usuarios WHERE id_usuario = $1',
            [req.params.id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).send('Usuário não encontrado.');
        }

        res.render('usuarios/editar', {
            titulo: 'Editar usuário',
            usuarioEditado: resultado.rows[0]
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar usuário.');
    }
});

// Atualizar usuário
router.post('/:id/editar', async (req, res) => {
    try {
        const { nome, email, senha, status } = req.body;

        if (
            typeof nome !== 'string' || !nome.trim() ||
            typeof email !== 'string' || !email.trim() ||
            !['ativo', 'inativo'].includes(status)
        ) {
            return res.status(400).send('Nome, e-mail e status válidos são obrigatórios.');
        }

        if (
            Number(req.params.id) === Number(req.session.usuario.id) &&
            status !== 'ativo'
        ) {
            return res.status(400).send('Você não pode desativar sua própria conta.');
        }

        let resultado;
        if (typeof senha === 'string' && senha.length > 0) {
            const senhaHash = await bcrypt.hash(senha, 10);
            resultado = await BD.query(
                'UPDATE usuarios SET nome = $1, email = $2, senha = $3, status = $4 WHERE id_usuario = $5 RETURNING id_usuario',
                [nome.trim(), email.trim(), senhaHash, status, req.params.id]
            );
        } else {
            resultado = await BD.query(
                'UPDATE usuarios SET nome = $1, email = $2, status = $3 WHERE id_usuario = $4 RETURNING id_usuario',
                [nome.trim(), email.trim(), status, req.params.id]
            );
        }

        if (resultado.rowCount === 0) {
            return res.status(404).send('Usuário não encontrado.');
        }

        res.redirect('/usuarios');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao atualizar usuário.');
    }
});

// Desativar usuário
router.post('/:id/desativar', async (req, res) => {
    try {
        if (Number(req.params.id) === Number(req.session.usuario.id)) {
            return res.status(400).send('Você não pode desativar sua própria conta.');
        }

        await BD.query(
            "UPDATE usuarios SET status = 'inativo' WHERE id_usuario = $1",
            [req.params.id]
        );

        res.redirect('/usuarios');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao desativar usuário.');
    }
});

// Excluir usuário e seus dados de login
router.post('/:id/excluir', async (req, res) => {
    if (Number(req.params.id) === Number(req.session.usuario.id)) {
        return res.status(400).send('Você não pode excluir sua própria conta.');
    }

    let cliente;
    try {
        cliente = await BD.connect();
        await cliente.query('BEGIN');
        await cliente.query(
            'DELETE FROM login WHERE id_usuario = $1',
            [req.params.id]
        );
        const resultado = await cliente.query(
            'DELETE FROM usuarios WHERE id_usuario = $1 RETURNING id_usuario',
            [req.params.id]
        );

        if (resultado.rowCount === 0) {
            await cliente.query('ROLLBACK');
            return res.status(404).send('Usuário não encontrado.');
        }

        await cliente.query('COMMIT');
        res.redirect('/usuarios');
    } catch (erro) {
        if (cliente) {
            try {
                await cliente.query('ROLLBACK');
            } catch (erroRollback) {
                console.error('Erro ao desfazer exclusão de usuário:', erroRollback);
            }
        }

        console.error(erro);
        if (erro.code === '23503') {
            return res.status(409).send('Não é possível excluir este usuário porque há outros registros relacionados.');
        }
        res.status(500).send('Erro ao excluir usuário.');
    } finally {
        if (cliente) {
            cliente.release();
        }
    }
});

module.exports = router;

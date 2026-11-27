
const express = require('express');
const BD = require('../db');

const router = express.Router();

// Listar categorias
router.get('/', async (req, res) => {
    try {
        const ordenacaoPermitida = {
            nome_az: 'nome ASC',
            nome_za: 'nome DESC',
            id_crescente: 'id_categoria ASC',
            id_decrescente: 'id_categoria DESC'
        };
        const ordenacao = ordenacaoPermitida[req.query.ordenar] || 'id_categoria ASC';
        const resultado = await BD.query(
            `SELECT id_categoria, nome, descricao
             FROM categorias
             ORDER BY ${ordenacao}`
        );
        const categoriaErro = req.session.categoriaErro || null;
        delete req.session.categoriaErro;

        res.render('categorias/index', {
            titulo: 'Categorias',
            categorias: resultado.rows,
            ordenacaoSelecionada: req.query.ordenar || 'id_crescente',
            categoriaErro
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao listar categorias.');
    }
});

// Exibir formulário
router.get('/novo', (req, res) => {
    res.render('categorias/novo', {
        titulo: 'Nova categoria'
    });
});

// Cadastrar categoria
router.post('/', async (req, res) => {
    const { nome, descricao } = req.body;

    if (
        typeof nome !== 'string' || !nome.trim() || nome.trim().length > 100 ||
        (typeof descricao !== 'undefined' && typeof descricao !== 'string') ||
        (typeof descricao === 'string' && descricao.trim().length > 255)
    ) {
        return res.status(400).send('Informe um nome válido e uma descrição de até 255 caracteres.');
    }

    try {
        await BD.query(
            'INSERT INTO categorias (nome, descricao) VALUES ($1, $2)',
            [nome.trim(), descricao && descricao.trim() ? descricao.trim() : null]
        );

        res.redirect('/categorias');
    } catch (erro) {
        console.error(erro);
        if (erro.code === '23505') {
            return res.status(409).send('Já existe uma categoria com esse nome.');
        }
        res.status(500).send('Erro ao cadastrar categoria.');
    }
});

// Exibir formulário de edição
router.get('/:id/editar', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).send('Identificador de categoria inválido.');
    }

    try {
        const resultado = await BD.query(
            'SELECT id_categoria, nome, descricao FROM categorias WHERE id_categoria = $1',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).send('Categoria não encontrada.');
        }

        res.render('categorias/editar', {
            titulo: 'Editar categoria',
            categoria: resultado.rows[0]
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar categoria.');
    }
});

// Atualizar categoria
router.post('/:id/editar', async (req, res) => {
    const id = Number(req.params.id);
    const { nome, descricao } = req.body;

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).send('Identificador de categoria inválido.');
    }

    if (
        typeof nome !== 'string' || !nome.trim() || nome.trim().length > 100 ||
        (typeof descricao !== 'undefined' && typeof descricao !== 'string') ||
        (typeof descricao === 'string' && descricao.trim().length > 255)
    ) {
        return res.status(400).send('Informe um nome válido e uma descrição de até 255 caracteres.');
    }

    try {
        const resultado = await BD.query(
            `UPDATE categorias
             SET nome = $1, descricao = $2
             WHERE id_categoria = $3
             RETURNING id_categoria`,
            [nome.trim(), descricao && descricao.trim() ? descricao.trim() : null, id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).send('Categoria não encontrada.');
        }

        res.redirect('/categorias');
    } catch (erro) {
        console.error(erro);
        if (erro.code === '23505') {
            return res.status(409).send('Já existe uma categoria com esse nome.');
        }
        res.status(500).send('Erro ao atualizar categoria.');
    }
});

// Excluir categoria
router.post('/:id/excluir', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).send('Identificador de categoria inválido.');
    }

    try {
        const produtos = await BD.query(
            'SELECT id_produto, nome FROM produtos WHERE id_categoria = $1 ORDER BY nome',
            [id]
        );

        if (produtos.rows.length > 0) {
            const listaProdutos = produtos.rows
                .map((produto) => `${produto.id_produto} - ${produto.nome}`)
                .join(', ');

            req.session.categoriaErro =
                `Não é possível excluir esta categoria porque existem produtos cadastrados nela: ${listaProdutos}.`;
            return res.redirect('/categorias');
        }

        const resultado = await BD.query(
            'DELETE FROM categorias WHERE id_categoria = $1 RETURNING id_categoria',
            [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).send('Categoria não encontrada.');
        }

        res.redirect('/categorias');
    } catch (erro) {
        console.error(erro);
        if (erro.code === '23503') {
            req.session.categoriaErro =
                'Não é possível excluir esta categoria porque existem produtos cadastrados nela.';
            return res.redirect('/categorias');
        }
        res.status(500).send(
            'Erro ao excluir categoria.'
        );
    }
});

module.exports = router;

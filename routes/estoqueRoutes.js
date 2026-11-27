
const express = require('express');
const BD = require('../db');

const router = express.Router();

const quantidadeValida = (valor) => (
    typeof valor === 'string' &&
    valor.trim() !== '' &&
    Number.isSafeInteger(Number(valor)) &&
    Number(valor) >= 0
);

// Consultar estoque
router.get('/', async (req, res) => {
    try {
        const ordenacaoPermitida = {
            nome_az: 'p.nome ASC',
            nome_za: 'p.nome DESC',
            id_crescente: 'e.id_produto ASC',
            id_decrescente: 'e.id_produto DESC'
        };
        const ordenacao = ordenacaoPermitida[req.query.ordenar] || 'p.nome ASC';
        const resultado = await BD.query(`
            SELECT
                e.id_estoque,
                e.id_produto,
                e.quantidade_atual,
                e.quantidade_minima,
                p.nome AS produto_nome
            FROM estoque e
            JOIN produtos p ON p.id_produto = e.id_produto
            ORDER BY ${ordenacao}
        `);

        res.render('estoque/index', {
            estoque: resultado.rows,
            ordenacaoSelecionada: req.query.ordenar || 'nome_az'
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao consultar estoque.');
    }
});

// Exibir formulário para incluir produto no estoque
router.get('/novo', async (req, res) => {
    try {
        const resultado = await BD.query(`
            SELECT p.id_produto, p.nome
            FROM produtos p
            WHERE NOT EXISTS (
                SELECT 1
                FROM estoque e
                WHERE e.id_produto = p.id_produto
            )
            ORDER BY p.nome
        `);

        res.render('estoque/novo', {
            titulo: 'Novo estoque',
            produtos: resultado.rows
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar produtos disponíveis.');
    }
});

// Adicionar produto ao estoque
router.post('/', async (req, res) => {
    const { id_produto, quantidade_atual, quantidade_minima } = req.body;
    const idProduto = Number(id_produto);

    if (
        !Number.isSafeInteger(idProduto) || idProduto < 1 ||
        !quantidadeValida(quantidade_atual) ||
        !quantidadeValida(quantidade_minima)
    ) {
        return res.status(400).send('Selecione um produto e informe quantidades inteiras iguais ou maiores que zero.');
    }

    try {
        await BD.query(
            `INSERT INTO estoque (id_produto, quantidade_atual, quantidade_minima)
             VALUES ($1, $2, $3)`,
            [idProduto, Number(quantidade_atual), Number(quantidade_minima)]
        );

        res.redirect('/estoque');
    } catch (erro) {
        console.error(erro);
        if (erro.code === '23505') {
            return res.status(409).send('Este produto já possui um registro de estoque.');
        }
        if (erro.code === '23503') {
            return res.status(400).send('O produto selecionado não existe.');
        }
        res.status(500).send('Erro ao adicionar produto ao estoque.');
    }
});

// Exibir formulário de edição do estoque
router.get('/:id/editar', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).send('Identificador de estoque inválido.');
    }

    try {
        const resultado = await BD.query(`
            SELECT
                e.id_estoque,
                e.id_produto,
                e.quantidade_atual,
                e.quantidade_minima,
                p.nome AS produto_nome
            FROM estoque e
            JOIN produtos p ON p.id_produto = e.id_produto
            WHERE e.id_estoque = $1
        `, [id]);

        if (resultado.rows.length === 0) {
            return res.status(404).send('Registro de estoque não encontrado.');
        }

        res.render('estoque/editar', {
            titulo: 'Editar estoque',
            estoqueItem: resultado.rows[0]
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar estoque para edição.');
    }
});

// Salvar alterações do estoque
router.post('/:id/editar', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).send('Identificador de estoque inválido.');
    }

    const { quantidade_atual, quantidade_minima } = req.body;
    if (!quantidadeValida(quantidade_atual) || !quantidadeValida(quantidade_minima)) {
        return res.status(400).send('Informe quantidades inteiras iguais ou maiores que zero.');
    }

    try {
        const resultado = await BD.query(
            `UPDATE estoque
             SET quantidade_atual = $1, quantidade_minima = $2
             WHERE id_estoque = $3
             RETURNING id_estoque`,
            [Number(quantidade_atual), Number(quantidade_minima), id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).send('Registro de estoque não encontrado.');
        }

        res.redirect('/estoque');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao salvar alterações do estoque.');
    }
});

module.exports = router;

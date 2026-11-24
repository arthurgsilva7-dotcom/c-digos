const express = require('express');
const BD = require('../db');
const {
    imagensProdutos,
    urlsImagensPermitidas,
    normalizarImagem,
    caminhoImagem
} = require('../utils/imagensProdutos');

const router = express.Router();

function validarProduto(dados) {
    const { nome, descricao, url, preco, quantidade, id_categoria } = dados;

    if (
        typeof nome !== 'string' || !nome.trim() || nome.trim().length > 100 ||
        (typeof descricao !== 'undefined' && typeof descricao !== 'string') ||
        (typeof descricao === 'string' && descricao.trim().length > 255) ||
        typeof url !== 'string' || !urlsImagensPermitidas.has(url) ||
        typeof preco !== 'string' || !/^\d{1,8}(\.\d{1,2})?$/.test(preco.trim()) ||
        typeof quantidade !== 'string' || quantidade.trim() === '' ||
        !Number.isSafeInteger(Number(quantidade)) || Number(quantidade) < 0 ||
        typeof id_categoria !== 'string' || id_categoria.trim() === '' ||
        !Number.isSafeInteger(Number(id_categoria)) || Number(id_categoria) < 1
    ) {
        return null;
    }

    return {
        nome: nome.trim(),
        descricao: typeof descricao === 'string' && descricao.trim() ? descricao.trim() : null,
        url,
        preco: Number(preco),
        quantidade: Number(quantidade),
        idCategoria: Number(id_categoria)
    };
}

// Listar produtos
router.get('/', async (req, res) => {
    try {
        const resultado = await BD.query(`
            SELECT
                p.id_produto,
                p.nome,
                p.descricao,
                p.url,
                p.preco,
                p.quantidade,
                p.id_categoria,
                c.nome AS categoria_nome
            FROM produtos p
            JOIN categorias c ON c.id_categoria = p.id_categoria
            ORDER BY p.id_produto
        `);

        const produtos = resultado.rows.map((produto) => ({
            ...produto,
            imagem_src: caminhoImagem(produto.url)
        }));

        res.render('produtos/index', {
            titulo: 'Produtos',
            produtos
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
            'SELECT id_categoria, nome FROM categorias ORDER BY nome'
        );

        res.render('produtos/novo', {
            titulo: 'Novo produto',
            categorias: resultado.rows,
            imagens: imagensProdutos
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar categorias para o produto.');
    }
});

// Cadastrar produto
router.post('/', async (req, res) => {
    const produto = validarProduto(req.body);
    if (!produto) {
        return res.status(400).send('Preencha os dados do produto com valores válidos.');
    }

    try {
        await BD.query(
            `INSERT INTO produtos
                (nome, descricao, url, preco, quantidade, id_categoria)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [
                produto.nome,
                produto.descricao,
                produto.url,
                produto.preco,
                produto.quantidade,
                produto.idCategoria
            ]
        );

        res.redirect('/produtos');
    } catch (erro) {
        console.error(erro);
        if (erro.code === '23503') {
            return res.status(400).send('A categoria selecionada não existe.');
        }
        res.status(500).send('Erro ao cadastrar produto.');
    }
});

// Formulário de edição
router.get('/:id/editar', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).send('Identificador de produto inválido.');
    }

    try {
        const [produtoResultado, categoriasResultado] = await Promise.all([
            BD.query(
                `SELECT id_produto, nome, descricao, url, preco, quantidade, id_categoria
                 FROM produtos
                 WHERE id_produto = $1`,
                [id]
            ),
            BD.query('SELECT id_categoria, nome FROM categorias ORDER BY nome')
        ]);

        if (produtoResultado.rows.length === 0) {
            return res.status(404).send('Produto não encontrado.');
        }

        const produto = produtoResultado.rows[0];
        produto.url = normalizarImagem(produto.url) || '';

        res.render('produtos/editar', {
            titulo: 'Editar produto',
            produto,
            imagemSrc: caminhoImagem(produto.url),
            categorias: categoriasResultado.rows,
            imagens: imagensProdutos
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar produto para edição.');
    }
});

// Atualizar produto
router.post('/:id/editar', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).send('Identificador de produto inválido.');
    }

    const produto = validarProduto(req.body);
    if (!produto) {
        return res.status(400).send('Preencha os dados do produto com valores válidos.');
    }

    try {
        const resultado = await BD.query(
            `UPDATE produtos
             SET nome = $1, descricao = $2, url = $3, preco = $4,
                 quantidade = $5, id_categoria = $6
             WHERE id_produto = $7
             RETURNING id_produto`,
            [
                produto.nome,
                produto.descricao,
                produto.url,
                produto.preco,
                produto.quantidade,
                produto.idCategoria,
                id
            ]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).send('Produto não encontrado.');
        }

        res.redirect('/produtos');
    } catch (erro) {
        console.error(erro);
        if (erro.code === '23503') {
            return res.status(400).send('A categoria selecionada não existe.');
        }
        res.status(500).send('Erro ao atualizar produto.');
    }
});

// Excluir produto
router.post('/:id/excluir', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).send('Identificador de produto inválido.');
    }

    try {
        const estoque = await BD.query(
            'SELECT id_estoque FROM estoque WHERE id_produto = $1 ORDER BY id_estoque',
            [id]
        );

        if (estoque.rows.length > 0) {
            const idsEstoque = estoque.rows
                .map((item) => item.id_estoque)
                .join(', ');
            return res.status(409).send(
                `Não é possível excluir este produto porque está vinculado aos registros de estoque: ${idsEstoque}.`
            );
        }

        const resultado = await BD.query(
            'DELETE FROM produtos WHERE id_produto = $1 RETURNING id_produto',
            [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).send('Produto não encontrado.');
        }

        res.redirect('/produtos');
    } catch (erro) {
        console.error(erro);
        if (erro.code === '23503') {
            return res.status(409).send(
                'Não é possível excluir este produto porque há outros registros vinculados.'
            );
        }
        res.status(500).send('Erro ao excluir produto.');
    }
});

module.exports = router;

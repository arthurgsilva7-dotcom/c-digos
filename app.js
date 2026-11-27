
const express = require('express');
const session = require('express-session');
const fs = require('fs');
const path = require('path');
const BD = require('./db');
const { imagensProdutos, caminhoImagem } = require('./utils/imagensProdutos');

const app = express();
const PORTA = 3000;

// Configuração do EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Arquivos públicos: CSS, JavaScript e imagens
app.use(express.static(path.join(__dirname, 'public')));

// Leitura dos dados enviados pelos formulários
app.use(express.urlencoded({ extended: true, limit: '8mb' }));
app.use(express.json({ limit: '8mb' }));

// Configuração das sessões
app.use(session({
    secret: process.env.SESSION_SECRET || 'viltrum-thec-chave-local',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60
    }
}));

// Disponibiliza o usuário conectado nas páginas EJS
app.use((req, res, next) => {
    res.locals.usuario = req.session.usuario || null;
    next();
});

// Importação das rotas
const loginRoutes = require('./routes/loginRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');
const categoriasRoutes = require('./routes/categoriasRoutes');
const produtosRoutes = require('./routes/produtosRoutes');
const estoqueRoutes = require('./routes/estoqueRoutes');

const exigirLogin = require('./middlewares/autenticacao');


// Página inicial: landing page pública
app.get('/', async (req, res) => {
    try {
        const resultado = await BD.query(`
            SELECT id_produto, nome, descricao, url, preco, quantidade
            FROM produtos
            ORDER BY id_produto;
        `);

        const produtos = resultado.rows.map((produto) => {
            const imagemPadrao = imagensProdutos.find(
                (imagem) => imagem.produto.toLowerCase() === produto.nome.trim().toLowerCase()
            );

            return {
                ...produto,
                imagem_src: caminhoImagem(produto.url) ||
                    (imagemPadrao ? caminhoImagem(imagemPadrao.url) : null)
            };
        });

        res.render('landing/index', { produtos });
    } catch (erro) {
        console.error('Erro ao buscar produtos:', erro);
        res.status(500).send('Erro interno do servidor');
    }
});


// Rotas de login e logout
app.use('/login', loginRoutes);

// Página administrativa protegida
app.get('/admin', exigirLogin, (req, res) => {
    res.redirect('/dashboard');
});

// Dashboard protegido
app.get('/dashboard', exigirLogin, async (req, res) => {
    try {
        const consulta = await fs.promises.readFile(
            path.join(__dirname, 'sql', 'dashboard.sql'),
            'utf8'
        );
        const resultado = await BD.query(consulta);

        res.render('dashboard', {
            titulo: 'Dashboard',
            resumo: resultado.rows[0]
        });
    } catch (erro) {
        console.error('Erro ao carregar dashboard:', erro);
        res.status(500).send('Erro ao carregar os dados do dashboard.');
    }
});

// Rotas protegidas do sistema
app.use('/usuarios', exigirLogin, usuariosRoutes);
app.use('/categorias', exigirLogin, categoriasRoutes);
app.use('/produtos', exigirLogin, produtosRoutes);
app.use('/estoque', exigirLogin, estoqueRoutes);

// Página não encontrada
app.use((req, res) => {
    res.status(404).send('Página não encontrada.');
});




// Inicialização do servidor
app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
});

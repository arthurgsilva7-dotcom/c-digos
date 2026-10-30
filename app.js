
const express = require('express');
const session = require('express-session');
const path = require('path');
const BD = require('./db');

const app = express();
const PORTA = 3000;

// Configuração do EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Arquivos públicos: CSS, JavaScript e imagens
app.use(express.static(path.join(__dirname, 'public')));

// Leitura dos dados enviados pelos formulários
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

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
            SELECT id_produto, nome, descricao, url, quantidade
            FROM produtos;
        `);

  
        console.log(resultado.rows); 
        
        res.render('landing/index', { produtos: resultado.rows });
    } catch (erro) {
        console.error('Erro ao buscar produtos:', erro);
        res.status(500).send('Erro interno do servidor');
    }
});


// Rotas de login e logout
app.use('/login', loginRoutes);

// Página administrativa protegida
app.get('/admin', exigirLogin, (req, res) => {
    res.render('admin');
});

// Dashboard protegido
app.get('/dashboard', exigirLogin, (req, res) => {
    res.render('dashboard');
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

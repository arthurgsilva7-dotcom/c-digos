
const { Pool } = require('pg');
require('dotenv').config();
console.log('Senha carregada:', typeof process.env.DB_PASSWORD);

// Configuração da conexão com o PostgreSQL
const BD = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
});

// Testa a conexão com o banco
BD.query('SELECT NOW()')
    .then((resultado) => {
        console.log('Conexão com PostgreSQL realizada com sucesso!');
        console.log('Horário do banco:', resultado.rows[0].now);
    })
    .catch((erro) => {
        console.error('Erro ao conectar ao PostgreSQL:', erro.message);
    });

module.exports = BD;

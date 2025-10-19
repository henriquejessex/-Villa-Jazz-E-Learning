const { Pool } = require('pg');

// 1. Cria a instância do Pool. O Pool gerencia várias conexões de forma eficiente.
const pool = new Pool({
    // Credenciais que casam com o seu docker-compose.yml:
    user: process.env.DB_USER,
    host: process.env.DB_HOST, // O DB está mapeado para o localhost via Docker
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT, // Porta do PostgreSQL
});

// 2. Teste de Conexão: Tenta estabelecer a primeira conexão para validar as credenciais.
pool.connect()
    .then(() => console.log('Conectado com sucesso ao PostgreSQL! [DB STATUS OK]'))
    // Se o Docker não estiver rodando ou as credenciais estiverem erradas
    .catch(err => console.error('ERRO NA CONEXÃO COM O BANCO DE DADOS. Verifique o Docker:', err));

// 3. Exporta uma função que encapsula o pool.query. 
// O método query é o que permite executar comandos SQL.
module.exports = {
    query: (text, params) => pool.query(text, params),
};

require('dotenv').config();

const express = require('express');
const app = express();
const cors = require('cors');
const PORT = 8080;

// Importação de todas as rotas
const authRoutes = require('./src/routes/authRoutes');
const courseRoutes = require('./src/routes/courseRoutes'); // Alterado de 'router' para 'courseRoutes'
const moduleRoutes = require('./src/routes/moduleRoutes');
const aulaRoutes = require('./src/routes/aulaRoutes');

// Middleware para processar JSON (Deve vir antes de todas as rotas)
app.use(express.json());

// FIX CORS: Permite requisições de qualquer origem durante o desenvolvimento
app.use(cors());

// ----------------------------------------------------
// Conexão das Rotas ao Servidor
// ----------------------------------------------------

// ROTA 1: Autenticação (Login, Cadastro)
app.use('/api/auth', authRoutes);

// ROTA 2: Cursos (Criação, Listagem de Alunos)
app.use('/api/cursos', courseRoutes);

// ROTA 3: Módulos (Criação)
app.use('/api/modulos', moduleRoutes);

// ROTA 4: Aulas (Criação)
app.use('/api/aulas', aulaRoutes);

// ----------------------------------------------------
// Rotas de teste
// ----------------------------------------------------
app.get('/', (req, res) => {
    res.status(200).send('API VILLA JAZZ RODANDO');
});

// Inicialização do Servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
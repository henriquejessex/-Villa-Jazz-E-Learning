require('dotenv').config(); 
const db = require('./db');

async function createTables() {
    console.log('Iniciando a criação das tabelas...');

    try {
        // 1. Tabela USUARIOS (Professores, Alunos e Admins)
        await db.query(`
            CREATE TABLE IF NOT EXISTS usuarios (
                id SERIAL PRIMARY KEY,
                nome VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                senha_hash VARCHAR(255) NOT NULL,
                papel VARCHAR(20) NOT NULL DEFAULT 'aluno', -- 'aluno', 'professor', 'admin'
                data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('Tabela 1/8: "usuarios" criada ou já existe.');

        // 2. Tabela CURSOS (Violão, Baixo, etc.)
        await db.query(`
            CREATE TABLE IF NOT EXISTS cursos (
                id SERIAL PRIMARY KEY,
                titulo VARCHAR(100) NOT NULL,
                descricao TEXT,
                nivel VARCHAR(50) NOT NULL,
                professor_id INTEGER NOT NULL REFERENCES usuarios(id),
                data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('Tabela 2/8: "cursos" criada ou já existe.');

        // 3. Tabela MATRICULAS (Relacionamento Aluno <-> Curso)
        await db.query(`
            CREATE TABLE IF NOT EXISTS matriculas (
                aluno_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
                curso_id INTEGER REFERENCES cursos(id) ON DELETE CASCADE,
                data_matricula TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (aluno_id, curso_id)
            );
        `);
        console.log('Tabela 3/8: "matriculas" criada ou já existe.');

        // 4. Tabela MODULOS (Capítulos de um Curso)
        await db.query(`
            CREATE TABLE IF NOT EXISTS modulos (
                id SERIAL PRIMARY KEY,
                curso_id INTEGER NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
                titulo VARCHAR(100) NOT NULL,
                ordem INTEGER NOT NULL,
                UNIQUE (curso_id, ordem)
            );
        `);
        console.log('Tabela 4/8: "modulos" criada ou já existe.');

        // 5. Tabela AULAS (Conteúdo Principal)
        await db.query(`
            CREATE TABLE IF NOT EXISTS aulas (
                id SERIAL PRIMARY KEY,
                modulo_id INTEGER NOT NULL REFERENCES modulos(id) ON DELETE CASCADE,
                titulo VARCHAR(100) NOT NULL,
                link_video VARCHAR(255) NOT NULL,
                duracao INTEGER, -- Duração em segundos
                ordem INTEGER NOT NULL,
                UNIQUE (modulo_id, ordem)
            );
        `);
        console.log('Tabela 5/8: "aulas" criada ou já existe.');

        // 6. Tabela MATERIAIS (PDFs, Partituras)
        await db.query(`
            CREATE TABLE IF NOT EXISTS materiais (
                id SERIAL PRIMARY KEY,
                aula_id INTEGER NOT NULL REFERENCES aulas(id) ON DELETE CASCADE,
                nome_arquivo VARCHAR(255) NOT NULL,
                link_download VARCHAR(255) NOT NULL, -- URL do armazenamento em nuvem
                tipo VARCHAR(50) -- Ex: 'pdf', 'partitura', 'audio'
            );
        `);
        console.log('Tabela 6/8: "materiais" criada ou já existe.');

        // 7. Tabela COMENTARIOS (Interação Aluno/Professor)
        await db.query(`
            CREATE TABLE IF NOT EXISTS comentarios (
                id SERIAL PRIMARY KEY,
                aula_id INTEGER NOT NULL REFERENCES aulas(id) ON DELETE CASCADE,
                usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
                texto TEXT NOT NULL,
                data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                comentario_pai_id INTEGER REFERENCES comentarios(id) -- Para respostas
            );
        `);
        console.log('Tabela 7/8: "comentarios" criada ou já existe.');
        
        // 8. Tabela PROGRESSO (Progresso do Aluno)
        await db.query(`
            CREATE TABLE IF NOT EXISTS progresso (
                aluno_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
                aula_id INTEGER REFERENCES aulas(id) ON DELETE CASCADE,
                concluido BOOLEAN DEFAULT FALSE,
                data_conclusao TIMESTAMP,
                PRIMARY KEY (aluno_id, aula_id)
            );
        `);
        console.log('Tabela 8/8: "progresso" criada ou já existe.');


        console.log('✅ Esquema do banco de dados criado com sucesso!');

    } catch (error) {
        console.error('❌ Erro ao criar tabelas:', error.message); 
    } finally {
        // Encerra a conexão e o processo Node.js
        await db.query('SELECT 1'); // Executa uma query simples para garantir que o pool funcione
        process.exit();
    }
}

createTables();

const db = require('../db/db');
// Não precisamos importar dotenv aqui, pois o server.js já o carrega e o db.js não usa as vars diretamente.

/**
 * Cria um novo curso no banco de dados.
 * Acesso restrito a professores e administradores.
 */
const createCourse = async (req, res) => {
    try {
        // 1. Extrai dados do corpo da requisição
        const { titulo, descricao, nivel } = req.body;

        // 2. O ID do professor é injetado no req.user pelo authMiddleware
        const professor_id = req.user.id;

        // Validação básica
        if (!titulo || !descricao || !nivel) {
            return res.status(400).json({ error: 'Título, descrição e nível são obrigatórios.' });
        }

        // 3. Comando SQL para inserção
        const sql = `
            INSERT INTO cursos (titulo, descricao, professor_id, nivel)
            VALUES ($1, $2, $3, $4)
            RETURNING *;
        `;
        const values = [titulo, descricao, professor_id, nivel];

        // 4. Executa a query
        const result = await db.query(sql, values);

        // 5. Retorna o curso criado com sucesso (Status 201 Created)
        res.status(201).json({
            message: 'Curso criado com sucesso!',
            course: result.rows[0]
        });

    } catch (error) {
        console.error('Erro ao criar curso:', error);
        res.status(500).json({ error: 'Erro interno do servidor ao tentar criar o curso.' });
    }
};

/**
 * Lista todos os cursos que um aluno está matriculado.
 * Acesso restrito a usuários logados.
 */
const listCoursesForStudent = async (req, res) => {
    try {
        // O ID do aluno é injetado no req.user pelo authMiddleware
        const aluno_id = req.user.id;

        // SQL que une as tabelas cursos e matriculas, filtrando pelo ID do aluno logado
        const sql = `
            SELECT 
                c.id, 
                c.titulo, 
                c.descricao, 
                c.nivel, 
                c.professor_id,
                m.data_matricula
            FROM cursos c
            JOIN matriculas m ON c.id = m.curso_id
            WHERE m.aluno_id = $1
            ORDER BY m.data_matricula DESC;
        `;
        const values = [aluno_id];

        const result = await db.query(sql, values);

        // Retorna a lista de cursos encontrados
        res.status(200).json({
            message: `Cursos matriculados encontrados para o aluno ${aluno_id}.`,
            courses: result.rows
        });

    } catch (error) {
        console.error('Erro ao listar cursos do aluno:', error);
        res.status(500).json({ error: 'Erro interno do servidor ao listar cursos.' });
    }
};
module.exports = {
    createCourse,
    listCoursesForStudent,
};

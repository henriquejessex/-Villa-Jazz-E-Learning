const db = require('../db/db');

// Lógica para criar um novo módulo dentro de um curso (apenas para professor/admin)
const createModule = async (req, res) => {
    // 1. Desestruturação dos dados da requisição (Body)
    const { titulo, ordem, curso_id } = req.body;

    // O ID do professor é injetado pelo middleware verifyToken e requireProfessorOrAdmin
    const professorId = req.user.id;

    // 2. Validação básica dos dados
    if (!titulo || ordem === undefined || !curso_id) {
        return res.status(400).json({
            message: 'Título, ordem e ID do curso são obrigatórios.'
        });
    }

    try {
        // 3. Verifica se o curso existe e se o professor logado é o dono dele
        const courseCheckQuery =
            'SELECT professor_id FROM cursos WHERE id = $1 AND professor_id = $2';
        const courseCheckResult = await db.query(courseCheckQuery, [curso_id, professorId]);

        // 4. Se o curso não for encontrado ou o professor não for o dono, rejeita.
        // O administrador pode pular essa checagem mais tarde, mas por enquanto, mantemos estrito.
        if (courseCheckResult.rowCount === 0) {
            return res.status(403).json({
                message: 'Acesso negado ou curso não encontrado. Você deve ser o professor responsável pelo curso.'
            });
        }

        // 5. Query SQL para inserção
        const query = `
            INSERT INTO modulos (curso_id, titulo, ordem)
            VALUES ($1, $2, $3)
            RETURNING id, curso_id, titulo, ordem;
        `;

        // 6. Execução da Query
        const values = [curso_id, titulo, ordem];
        const result = await db.query(query, values);

        // 7. Retorna sucesso (201 Created)
        res.status(201).json({
            message: 'Módulo criado com sucesso!',
            module: result.rows[0]
        });

    } catch (error) {
        console.error('Erro ao criar módulo:', error);
        res.status(500).json({
            message: 'Erro interno ao criar módulo.'
        });
    }
};

// Exporta a função para ser usada pelas rotas
module.exports = {
    createModule,
};
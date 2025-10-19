    const db = require('../db/db');

    // Lógica para criar uma nova aula dentro de um módulo (apenas para professor/admin)
    const createAula = async (req, res) => {
        // 1. Desestruturação dos dados da requisição
        const { titulo, link_video, duracao, ordem, modulo_id } = req.body;
        
        // O ID do professor é injetado pelo middleware
        // const professorId = req.user.id; // Não usado diretamente, mas garante que o user é um professor
        
        // 2. Validação básica dos dados
        if (!titulo || !link_video || duracao === undefined || ordem === undefined || !modulo_id) {
            return res.status(400).json({ 
                message: 'Título, link do vídeo, duração, ordem e ID do módulo são obrigatórios.' 
            });
        }

        try {
            // 3. Verifica se o módulo existe (para garantir que a foreign key seja válida)
            const moduleCheckQuery = 'SELECT id FROM modulos WHERE id = $1';
            const moduleCheckResult = await db.query(moduleCheckQuery, [modulo_id]);

            if (moduleCheckResult.rowCount === 0) {
                return res.status(404).json({ 
                    message: 'Módulo não encontrado. Não é possível criar a aula.' 
                });
            }
            
            // 4. Query SQL para inserção da aula
            const query = `
                INSERT INTO aulas (modulo_id, titulo, link_video, duracao, ordem)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING id, modulo_id, titulo, link_video, duracao, ordem;
            `;
            
            // 5. Execução da Query
            const values = [modulo_id, titulo, link_video, duracao, ordem];
            const result = await db.query(query, values);

            // 6. Retorna sucesso (201 Created)
            res.status(201).json({
                message: 'Aula criada com sucesso!',
                aula: result.rows[0]
            });

        } catch (error) {
            console.error('Erro ao criar aula:', error);
            res.status(500).json({ 
                message: 'Erro interno ao criar aula.' 
            });
        }
    };

    module.exports = {
        createAula,
    };
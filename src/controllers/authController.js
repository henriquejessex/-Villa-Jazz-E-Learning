const db = require('../db/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
// Carrega variáveis de ambiente (DB_HOST, JWT_SECRET, etc.)
require('dotenv').config(); 

// Lendo a chave secreta e o salt para hash
const JWT_SECRET = process.env.JWT_SECRET;
const SALT_ROUNDS = 10; 

// ----------------------------------------------------
// 1. REGISTRO DE USUÁRIO (POST /api/auth/register)
// ----------------------------------------------------
const registerUser = async (req, res) => {
    const { nome, email, senha } = req.body;
    
    // Validação básica
    if (!nome || !email || !senha) {
        return res.status(400).json({ message: 'Todos os campos (nome, email, senha) são obrigatórios.' });
    }

    try {
        // 1. Verificar se o usuário já existe
        const checkUserQuery = 'SELECT id FROM usuarios WHERE email = $1';
        const userExists = await db.query(checkUserQuery, [email]);

        if (userExists.rows.length > 0) {
            return res.status(409).json({ message: 'E-mail já cadastrado.' }); // 409 Conflict
        }

        // 2. Gerar o hash da senha
        const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS);

        // 3. Inserir novo usuário (papel 'aluno' por padrão)
        const insertUserQuery = `
            INSERT INTO usuarios (nome, email, senha_hash, papel) 
            VALUES ($1, $2, $3, 'aluno') 
            RETURNING id, nome, email, papel;
        `;
        const result = await db.query(insertUserQuery, [nome, email, senhaHash]);
        const newUser = result.rows[0];

        // 4. Gerar Token JWT para login automático após registro
        const token = jwt.sign(
            { id: newUser.id, email: newUser.email, papel: newUser.papel },
            JWT_SECRET,
            { expiresIn: '1d' } // Expira em 1 dia
        );

        res.status(201).json({
            message: 'Usuário registrado com sucesso!',
            token,
            user: { id: newUser.id, nome: newUser.nome, papel: newUser.papel }
        });

    } catch (error) {
        console.error('Erro ao registrar usuário:', error.message);
        res.status(500).json({ message: 'Erro interno do servidor ao registrar o usuário.' });
    }
};

// ----------------------------------------------------
// 2. LOGIN DE USUÁRIO (POST /api/auth/login)
// ----------------------------------------------------
const loginUser = async (req, res) => {
    const { email, senha } = req.body;

    // Validação básica
    if (!email || !senha) {
        return res.status(400).json({ message: 'E-mail e senha são obrigatórios.' });
    }

    try {
        // 1. Buscar usuário pelo email
        const findUserQuery = 'SELECT * FROM usuarios WHERE email = $1';
        const userResult = await db.query(findUserQuery, [email]);
        const user = userResult.rows[0];

        if (!user) {
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }

        // 2. Comparar a senha fornecida com o hash armazenado
        const passwordMatch = await bcrypt.compare(senha, user.senha_hash);

        if (!passwordMatch) {
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }

        // 3. Gerar Token JWT
        const token = jwt.sign(
            { id: user.id, email: user.email, papel: user.papel },
            JWT_SECRET,
            { expiresIn: '1d' } // Expira em 1 dia
        );
        
        // 4. Retornar token e dados do usuário (sem a senha hash!)
        res.status(200).json({
            message: 'Login realizado com sucesso!',
            token,
            user: { id: user.id, nome: user.nome, email: user.email, papel: user.papel }
        });

    } catch (error) {
        console.error('Erro durante o login:', error.message);
        res.status(500).json({ message: 'Erro interno do servidor durante o login.' });
    }
};


module.exports = {
    registerUser,
    loginUser,
};

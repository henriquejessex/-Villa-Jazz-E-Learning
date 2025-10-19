const jwt = require('jsonwebtoken');
require('dotenv').config(); // Garante que JWT_SECRET seja lido do .env

const JWT_SECRET = process.env.JWT_SECRET;

// Middleware principal: verifica o token e autentica o usuário
const verifyToken = (req, res, next) => {
    // 1. Extrai o token do cabeçalho 'Authorization' (ex: "Bearer [token]")
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) {
        // 401 Unauthorized: Nenhum token fornecido
        return res.status(401).json({ message: 'Acesso negado. Token não fornecido.' });
    }

    // 2. Verifica o token
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            // 403 Forbidden: Token inválido ou expirado
            return res.status(403).json({ message: 'Token inválido ou expirado.' });
        }

        // 3. Token válido: anexa os dados do usuário (id, email, papel) à requisição
        req.user = user;

        // Continua para o próximo middleware ou controlador
        next();
    });
};

// Middleware para verificar se o usuário é Professor ou Admin (usado para criação de conteúdo)
const requireProfessorOrAdmin = (req, res, next) => {
    // Este middleware assume que verifyToken já rodou e injetou req.user
    if (req.user && (req.user.papel === 'professor' || req.user.papel === 'admin')) {
        next(); // Permissão concedida
    } else {
        // 403 Forbidden: Usuário não tem o papel necessário
        res.status(403).json({
            message: 'Acesso negado. Requer papel de Professor ou Administrador.'
        });
    }
};

// Middleware para verificar se o usuário é Aluno (usado para ver progresso, etc.)
const requireAluno = (req, res, next) => {
    if (req.user && req.user.papel === 'aluno') {
        next();
    } else {
        res.status(403).json({
            message: 'Acesso negado. Requer papel de Aluno.'
        });
    }
};

module.exports = {
    verifyToken,
    requireProfessorOrAdmin,
    requireAluno,
};
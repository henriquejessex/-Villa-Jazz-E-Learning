const express = require('express');
const router = express.Router();
const { verifyToken, requireProfessorOrAdmin } = require('../middlewares/authMiddleware');
const { createModule } = require('../controllers/moduleController');

// Rota POST /api/modulos
// Protegida: Requer que o usuário esteja logado (verifyToken) e tenha o papel de professor ou admin (requireProfessorOrAdmin)
router.post('/', verifyToken, requireProfessorOrAdmin, createModule);

module.exports = router;
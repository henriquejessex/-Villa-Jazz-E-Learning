const express = require('express');
const router = express.Router();
const { verifyToken, requireProfessorOrAdmin } = require('../middlewares/authMiddleware');
const { createAula } = require('../controllers/aulaController'); // Importa a lógica do controlador

// Rota POST /api/aulas
// Protegida: Requer autenticação e permissão de professor/admin
router.post('/', verifyToken, requireProfessorOrAdmin, createAula);

module.exports = router;
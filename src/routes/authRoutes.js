const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Define a rota para o Cadastro de Usuários (POST /api/auth/register)
// Esta rota chama a função registerUser do nosso controlador.
router.post('/register', authController.registerUser);

// Rota para o Login de Usuários (URL completa: POST /api/auth/login)
// Aponta para a função loginUser que implementamos no controlador.
router.post('/login', authController.loginUser);


module.exports = router;

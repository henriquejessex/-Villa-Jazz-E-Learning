const express = require('express');
const router = express.Router();
// Importa o controlador que contém a lógica de negócio
const { createCourse, listCoursesForStudent } = require('../controllers/courseController');
// Importa o middleware para verificação de token e papéis
const { verifyToken, requireProfessorOrAdmin } = require('../middlewares/authMiddleware');

// Rota POST para criar um novo curso.
// 1. verifyToken: Garante que o usuário está logado e injeta req.user.
// 2. requireProfessorOrAdmin: Garante que apenas professores/admins podem prosseguir.
router.post('/', verifyToken, requireProfessorOrAdmin, createCourse);

// Rota GET para listar os cursos matriculados de um aluno.
// 1. verifyToken: Garante que o usuário está logado e injeta req.user (contendo o ID do aluno).
router.get('/aluno/cursos', verifyToken, listCoursesForStudent);

// Futuramente, teremos:
// router.get('/', verifyToken, listAllCourses); // Para ADMIN/PROF
// router.get('/:id', verifyToken, getCourseDetails); // Para ALUNOS MATRICULADOS

module.exports = router;

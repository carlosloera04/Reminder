// routes/api.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const upload = require('../middlewares/upload');

// Rutas existentes
router.get('/profesiones', userController.getProfessions);
router.post('/registro', userController.registerUser);
router.post('/usuario/:id/portafolio', upload.single('archivo'), userController.addPortfolioItem);
router.put('/usuario/:idUsuario/tarea/:idTarea', userController.toggleTask);
router.post('/usuario/:idUsuario/tarea', userController.addTask);
router.delete('/usuario/:idUsuario/tarea/:idTarea', userController.deleteTask);
router.delete('/usuario/:idUsuario/portafolio/:idArchivo', userController.deleteFile);

// --- NUEVA RUTA DE LOGIN ---
router.post('/login', userController.loginUser);

module.exports = router;
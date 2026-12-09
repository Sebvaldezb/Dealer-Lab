const express = require('express');
const router = express.Router();

const authControllers = require('../controllers/authControllers.js');
const userControllers = require('../controllers/userControllers.js');
const validarRegistroPublico = require('../middlewares/registroPublicoMiddleware.js');

const {
    autenticar
} = require('../middlewares/authMiddleware.js');

const {
    limitarLogin, limitarRegistro
} = require('../middlewares/rateLimitMiddleware.js');

// =============================================
// RUTAS PUBLICAS
// =============================================

router.post(
    '/login',
    limitarLogin,
    authControllers.login
);

router.post('/registro', limitarRegistro, validarRegistroPublico, userControllers.guardar);

// =============================================
// RUTAS PROTEGIDAS
// =============================================

router.get(
    '/perfil',
    autenticar,
    authControllers.perfil
);

module.exports = router;
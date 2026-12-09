
const express = require('express');
const router = express.Router();

const gameControllers = require('../controllers/gameControllers.js');

const {
    autenticar,
    autorizar
} = require('../middlewares/authMiddleware.js');

// =============================================
// RUTAS DE CONSULTA
// =============================================

// Listar juegos activos

router.get(
    '/listar',
    autenticar,
    autorizar('administrador', 'participante'),
    gameControllers.listar
);

// Consultar juego y sus variantes

router.get(
    '/:id',
    autenticar,
    autorizar('administrador', 'participante'),
    gameControllers.consultar
);

// =============================================
// RUTAS ADMINISTRATIVAS
// =============================================

// Registrar juego

router.post(
    '/agregar',
    autenticar,
    autorizar('administrador'),
    gameControllers.guardar
);

// Actualizar juego

router.put(
    '/editar/:id',
    autenticar,
    autorizar('administrador'),
    gameControllers.actualizar
);

// Desactivar juego

router.delete(
    '/eliminar/:id',
    autenticar,
    autorizar('administrador'),
    gameControllers.eliminar
);

module.exports = router;

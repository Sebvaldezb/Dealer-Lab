
const express = require('express');
const router = express.Router();

const userControllers = require('../controllers/userControllers.js');

const {
    autenticar,
    autorizar
} = require('../middlewares/authMiddleware.js');

// =============================================
// RUTAS ADMINISTRATIVAS DE USUARIOS
// =============================================

// Listar usuarios

router.get(
    '/listar',
    autenticar,
    autorizar('administrador'),
    userControllers.listar
);

// Consultar usuario individual

router.get(
    '/:id',
    autenticar,
    autorizar('administrador'),
    userControllers.consultar
);

// Registrar participante

router.post(
    '/agregar',
    autenticar,
    autorizar('administrador'),
    userControllers.guardar
);

// Actualizar participante

router.put(
    '/editar/:id',
    autenticar,
    autorizar('administrador'),
    userControllers.actualizar
);

// Desactivar participante

router.delete(
    '/eliminar/:id',
    autenticar,
    autorizar('administrador'),
    userControllers.eliminar
);

// Reactivar participante

router.patch(
    '/reactivar/:id',
    autenticar,
    autorizar('administrador'),
    userControllers.reactivar
);

module.exports = router;

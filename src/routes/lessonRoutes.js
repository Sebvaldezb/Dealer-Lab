
const express = require('express');

const router = express.Router();

const lessonControllers =
    require('../controllers/lessonControllers.js');

const {
    autenticar,
    autorizar
} = require('../middlewares/authMiddleware.js');

// =============================================
// LISTAR TODAS LAS LECCIONES
// =============================================

router.get(
    '/listar',
    autenticar,
    autorizar('administrador', 'participante'),
    lessonControllers.listar
);

// =============================================
// LISTAR LECCIONES POR JUEGO
// =============================================

router.get(
    '/juego/:idJuego',
    autenticar,
    autorizar('administrador', 'participante'),
    lessonControllers.listarPorJuego
);

// =============================================
// LISTAR LECCIONES POR VARIANTE
// =============================================

router.get(
    '/variante/:idVariante',
    autenticar,
    autorizar('administrador', 'participante'),
    lessonControllers.listarPorVariante
);

// =============================================
// CONSULTAR LECCION COMPLETA
// =============================================

router.get(
    '/:id',
    autenticar,
    autorizar('administrador', 'participante'),
    lessonControllers.consultar
);

// =============================================
// EXPORTAR RUTAS
// =============================================

module.exports = router;

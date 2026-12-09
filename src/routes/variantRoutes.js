
const express = require('express');

const router = express.Router();

const variantControllers =
    require('../controllers/variantControllers.js');

const {
    autenticar,
    autorizar
} = require('../middlewares/authMiddleware.js');

// =============================================
// LISTAR VARIANTES
// =============================================

router.get(
    '/listar',
    autenticar,
    autorizar('administrador', 'participante'),
    variantControllers.listar
);

// =============================================
// LISTAR VARIANTES POR JUEGO
// =============================================

router.get(
    '/juego/:idJuego',
    autenticar,
    autorizar('administrador', 'participante'),
    variantControllers.listarPorJuego
);

// =============================================
// CONSULTAR VARIANTE Y PAGOS
// =============================================

router.get(
    '/:id',
    autenticar,
    autorizar('administrador', 'participante'),
    variantControllers.consultar
);

module.exports = router;

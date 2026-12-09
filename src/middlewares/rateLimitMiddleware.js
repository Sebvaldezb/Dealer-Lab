const { rateLimit } = require('express-rate-limit');

// =============================================
// LIMITADOR DE INTENTOS DE INICIO DE SESION
// =============================================

const limitarLogin = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 5,

    standardHeaders: 'draft-8',

    legacyHeaders: false,

    skipSuccessfulRequests: true,

    message: {
        mensaje: 'Demasiados intentos de inicio de sesion. Intenta nuevamente en 15 minutos.'
    }

});

// Límite independiente; cuenta también los registros exitosos.
const limitarRegistro = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { mensaje: 'Demasiados intentos de registro. Intenta en 15 minutos.' }
});
module.exports = { limitarLogin, limitarRegistro };
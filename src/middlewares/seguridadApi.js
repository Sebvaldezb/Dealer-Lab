'use strict';

function cabecerasApi(req, res, next) {
    res.set('Cache-Control', 'no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    next();
}

function manejarErrorApi(err, req, res, next) {
    if (res.headersSent) return next(err);
    // No devolver el cuerpo rechazado, trazas, consultas o credenciales.
    const status = Number(err?.status || err?.statusCode);
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ mensaje: 'JSON inválido en la solicitud.' });
    if (err?.type === 'entity.too.large') return res.status(413).json({ mensaje: 'La solicitud es demasiado grande.' });
    if (status >= 400 && status < 500 && Number.isInteger(status)) {
        return res.status(status).json({ mensaje: 'Solicitud no válida o no permitida.' });
    }
    console.error('Error interno de API no gestionado.');
    return res.status(500).json({ mensaje: 'Error interno del servidor.' });
}
module.exports = { cabecerasApi, manejarErrorApi };

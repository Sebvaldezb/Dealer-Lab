// Solo estos campos pueden llegar al controlador de alta pública. El INSERT existente fija rol participante.
module.exports = function validarRegistroPublico(req, res, next) {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some(k => !['nombre', 'correo', 'password'].includes(k))) {
        return res.status(400).json({ mensaje: 'El registro solo acepta nombre, correo y contraseña.' });
    }
    next();
};

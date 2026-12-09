
const jwt = require('jsonwebtoken');

// =============================================
// MIDDLEWARE DE AUTENTICACION
// =============================================

const autenticar = (req, res, next) => {

    // Obtener encabezado Authorization

    const authorization = req.headers.authorization;

    if (!authorization) {
        return res.status(401).json({
            mensaje: 'Token de autenticacion requerido'
        });
    }

    // Validar formato Bearer

    const partes = authorization.split(' ');

    if (
        partes.length !== 2 ||
        partes[0].toLowerCase() !== 'bearer' ||
        !partes[1]
    ) {
        return res.status(401).json({
            mensaje: 'Formato de autenticacion invalido'
        });
    }

    const token = partes[1];

    let datos;

    // Verificar token JWT

    try {

        datos = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        );

    } catch (err) {

        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({
                mensaje: 'La sesion ha expirado'
            });
        }

        return res.status(401).json({
            mensaje: 'Token invalido'
        });
    }

    // Validar identificador del usuario

    if (
        !datos ||
        !Number.isInteger(datos.id_usuario) ||
        datos.id_usuario <= 0 ||
        datos.id_usuario > 2147483647
    ) {
        return res.status(401).json({
            mensaje: 'Token invalido'
        });
    }

    // Obtener conexion a MySQL

    req.getConnection((err, conn) => {

        if (err) {
            console.error(err.message);

            return res.status(500).json({
                mensaje: 'Error de conexion a MySQL'
            });
        }

        const sql = `
        SELECT
            id_usuario,
            nombre,
            correo,
            rol,
            activo,
            version_token
        FROM usuarios
        WHERE id_usuario = ?
        LIMIT 1
    `;

        conn.query(sql, [datos.id_usuario], (err, usuarios) => {

            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    mensaje: 'Error al verificar el usuario'
                });
            }

            const usuario = usuarios[0];

            // Comprobar que la cuenta siga activa

            if (!usuario || !usuario.activo) {
                return res.status(401).json({
                    mensaje: 'Usuario inexistente o inactivo'
                });
            }

            // Verificar la version actual del token

            if (
                !Number.isInteger(datos.version_token) ||
                datos.version_token !== usuario.version_token
            ) {
                return res.status(401).json({
                    mensaje: 'Sesion invalidada. Inicia sesion nuevamente'
                });
            }

            // Adjuntar usuario autenticado a la solicitud

            req.usuario = {
                id_usuario: usuario.id_usuario,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol
            };

            // Continuar al siguiente middleware o controlador

            req.versionToken = datos.version_token;
            next();
        });
    });
};

// =============================================
// MIDDLEWARE DE AUTORIZACION POR ROLES
// =============================================

const autorizar = (...rolesPermitidos) => {

    return (req, res, next) => {

        // Verificar que el usuario este autenticado

        if (!req.usuario) {
            return res.status(401).json({
                mensaje: 'Usuario no autenticado'
            });
        }

        // Verificar que tenga un rol autorizado

        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para realizar esta accion'
            });
        }

        // Permitir acceso

        next();
    };
};

// =============================================
// EXPORTAR MIDDLEWARES
// =============================================

module.exports = {
    autenticar,
    autorizar
};
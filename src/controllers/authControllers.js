
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const controller = {};

// Hash auxiliar para reducir diferencias de tiempo
// entre usuarios existentes e inexistentes.

const hashAuxiliar = bcrypt.hashSync(
    crypto.randomBytes(32).toString('hex'),
    12
);

// =============================================
// INICIO DE SESION
// =============================================

controller.login = (req, res) => {

    const { correo, password } = req.body ?? {};

    // Validar correo

    if (
        typeof correo !== 'string' ||
        correo.trim().length > 150 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())
    ) {
        return res.status(400).json({
            mensaje: 'Correo electronico invalido'
        });
    }

    // Validar contrasena

    if (
        typeof password !== 'string' ||
        password.length === 0 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.status(400).json({
            mensaje: 'Contrasena invalida'
        });
    }

    const correoNormalizado = correo.trim().toLowerCase();

    // Obtener conexion

    req.getConnection((err, conn) => {

        if (err) {
            console.error(err.message);

            return res.status(500).json({
                mensaje: 'Error de conexion a MySQL'
            });
        }

        // Buscar usuario

        const sql = `
            SELECT
                id_usuario,
                nombre,
                correo,
                password_hash,
                rol,
                activo,
                version_token
            FROM usuarios
            WHERE correo = ?
            LIMIT 1
        `;

        conn.query(sql, [correoNormalizado], async (err, usuarios) => {

            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    mensaje: 'Error al consultar el usuario'
                });
            }

            try {

                const usuario = usuarios[0];

                // Verificar contrasena

                const passwordCorrecta = await bcrypt.compare(
                    password,
                    usuario ? usuario.password_hash : hashAuxiliar
                );

                // Validar credenciales y estado de la cuenta

                if (
                    !usuario ||
                    !passwordCorrecta ||
                    !usuario.activo
                ) {
                    return res.status(401).json({
                        mensaje: 'Credenciales incorrectas o cuenta inactiva'
                    });
                }

                // Generar token JWT

                const token = jwt.sign(
                    {
                        id_usuario: usuario.id_usuario,
                        rol: usuario.rol,
                        version_token: usuario.version_token
                    },
                    process.env.JWT_SECRET,
                    {
                        algorithm: 'HS256',
                        expiresIn: process.env.JWT_EXPIRES_IN
                    }
);

                // Enviar respuesta

                res.status(200).json({
                    mensaje: 'Inicio de sesion exitoso',
                    token: token,
                    usuario: {
                        id_usuario: usuario.id_usuario,
                        nombre: usuario.nombre,
                        correo: usuario.correo,
                        rol: usuario.rol
                    }
                });

            } catch (error) {

                console.error(error.message);

                return res.status(500).json({
                    mensaje: 'Error durante la autenticacion'
                });
            }
        });
    });
};

// =============================================
// CONSULTAR PERFIL AUTENTICADO
// =============================================

controller.perfil = (req, res) => {

    res.status(200).json({
        mensaje: 'Usuario autenticado correctamente',
        usuario: req.usuario
    });
};

module.exports = controller;

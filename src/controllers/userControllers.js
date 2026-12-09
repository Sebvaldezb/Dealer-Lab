
const bcrypt = require('bcrypt');

const controller = {};

// =============================================
// REGISTRAR PARTICIPANTE
// =============================================

controller.guardar = async (req, res) => {

    const { nombre, correo, password } = req.body ?? {};

    // Validar nombre

    if (
        typeof nombre !== 'string' ||
        nombre.trim().length === 0 ||
        Array.from(nombre.trim()).length > 120
    ) {
        return res.status(400).json({
            mensaje: 'Nombre invalido'
        });
    }

    // Validar correo electronico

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
        password.length < 12 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.status(400).json({
            mensaje: 'La contrasena debe tener al menos 12 caracteres y un maximo de 72 bytes'
        });
    }

    const nombreNormalizado = nombre.trim();
    const correoNormalizado = correo.trim().toLowerCase();

    try {

        // Generar hash de la contrasena

        const passwordHash = await bcrypt.hash(password, 12);

        // Obtener conexion a MySQL

        req.getConnection((err, conn) => {

            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    mensaje: 'Error de conexion a MySQL'
                });
            }

            // Registrar participante

            const sql = `
                INSERT INTO usuarios (
                    nombre,
                    correo,
                    password_hash,
                    rol,
                    activo
                )
                VALUES (?, ?, ?, 'participante', TRUE)
            `;

            conn.query(sql, [
                nombreNormalizado,
                correoNormalizado,
                passwordHash
            ], (err, resultado) => {

                if (err) {

                    if (err.code === 'ER_DUP_ENTRY') {
                        return res.status(409).json({
                            mensaje: 'El correo ya esta registrado'
                        });
                    }

                    console.error(err.message);

                    return res.status(500).json({
                        mensaje: 'Error al registrar el usuario'
                    });
                }

                res.status(201).json({
                    mensaje: 'Participante registrado correctamente',
                    usuario: {
                        id_usuario: resultado.insertId,
                        nombre: nombreNormalizado,
                        correo: correoNormalizado,
                        rol: 'participante',
                        activo: 1
                    }
                });
            });
        });

    } catch (error) {

        console.error(error.message);

        return res.status(500).json({
            mensaje: 'Error durante el registro'
        });
    }
};


// =============================================
// LISTAR USUARIOS
// =============================================

controller.listar = (req, res) => {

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
                fecha_registro
            FROM usuarios
            ORDER BY id_usuario
        `;

        conn.query(sql, (err, usuarios) => {

            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    mensaje: 'Error al consultar los usuarios'
                });
            }

            res.status(200).json(usuarios);
        });
    });
};

// =============================================
// CONSULTAR USUARIO INDIVIDUAL
// =============================================

controller.consultar = (req, res) => {

    const id = Number(req.params.id);

    // Validar identificador

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return res.status(400).json({
            mensaje: 'Identificador de usuario invalido'
        });
    }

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
                fecha_registro
            FROM usuarios
            WHERE id_usuario = ?
            LIMIT 1
        `;

        conn.query(sql, [id], (err, usuarios) => {

            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    mensaje: 'Error al consultar el usuario'
                });
            }

            if (usuarios.length === 0) {
                return res.status(404).json({
                    mensaje: 'Usuario no encontrado'
                });
            }

            res.status(200).json(usuarios[0]);
        });
    });
};



// =============================================
// ACTUALIZAR PARTICIPANTE
// =============================================

controller.actualizar = (req, res) => {

    const id = Number(req.params.id);

    const { nombre, correo } = req.body ?? {};

    // Validar identificador

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return res.status(400).json({
            mensaje: 'Identificador de usuario invalido'
        });
    }

    // Impedir modificaciones de campos restringidos

    const camposPermitidos = ['nombre', 'correo'];

    const camposInvalidos = Object.keys(req.body ?? {})
        .filter(campo => !camposPermitidos.includes(campo));

    if (camposInvalidos.length > 0) {
        return res.status(400).json({
            mensaje: 'La solicitud contiene campos no permitidos'
        });
    }

    // Validar nombre

    if (
        typeof nombre !== 'string' ||
        nombre.trim().length === 0 ||
        Array.from(nombre.trim()).length > 120
    ) {
        return res.status(400).json({
            mensaje: 'Nombre invalido'
        });
    }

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

    const nombreNormalizado = nombre.trim();
    const correoNormalizado = correo.trim().toLowerCase();

    // Obtener conexion

    req.getConnection((err, conn) => {

        if (err) {
            console.error(err.message);

            return res.status(500).json({
                mensaje: 'Error de conexion a MySQL'
            });
        }

        // Actualizar exclusivamente participantes

        const sql = `
            UPDATE usuarios
            SET
                nombre = ?,
                correo = ?
            WHERE id_usuario = ?
            AND rol = 'participante'
        `;

        conn.query(sql, [
            nombreNormalizado,
            correoNormalizado,
            id
        ], (err, resultado) => {

            if (err) {

                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({
                        mensaje: 'El correo ya esta registrado'
                    });
                }

                console.error(err.message);

                return res.status(500).json({
                    mensaje: 'Error al actualizar el usuario'
                });
            }

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    mensaje: 'Participante no encontrado'
                });
            }

            res.status(200).json({
                mensaje: 'Participante actualizado correctamente',
                usuario: {
                    id_usuario: id,
                    nombre: nombreNormalizado,
                    correo: correoNormalizado,
                    rol: 'participante'
                }
            });
        });
    });
};



// =============================================
// CAMBIAR ESTADO DE UN PARTICIPANTE
// =============================================

const cambiarEstado = (req, res, nuevoEstado) => {

    const id = Number(req.params.id);

    // Validar identificador

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return res.status(400).json({
            mensaje: 'Identificador de usuario invalido'
        });
    }

    // Obtener conexion

    req.getConnection((err, conn) => {

        if (err) {
            console.error(err.message);

            return res.status(500).json({
                mensaje: 'Error de conexion a MySQL'
            });
        }

        // Cambiar exclusivamente el estado de participantes

        const sql = `
            UPDATE usuarios
            SET
                activo = ?,
                version_token = version_token + 1
            WHERE id_usuario = ?
            AND rol = 'participante'
            AND activo = ?
        `;

        const estadoAnterior = nuevoEstado === 1 ? 0 : 1;

        conn.query(sql, [
            nuevoEstado,
            id,
            estadoAnterior
        ], (err, resultado) => {

            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    mensaje: 'Error al cambiar el estado del usuario'
                });
            }

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    mensaje: 'Participante no encontrado o estado incorrecto'
                });
            }

            res.status(200).json({
                mensaje: nuevoEstado === 1
                    ? 'Participante reactivado correctamente'
                    : 'Participante desactivado correctamente',

                id_usuario: id,
                activo: nuevoEstado
            });
        });
    });
};

// =============================================
// DESACTIVAR PARTICIPANTE
// =============================================

controller.eliminar = (req, res) => {

    cambiarEstado(req, res, 0);
};

// =============================================
// REACTIVAR PARTICIPANTE
// =============================================

controller.reactivar = (req, res) => {

    cambiarEstado(req, res, 1);
};


module.exports = controller;

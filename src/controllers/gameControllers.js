
const controller = {};
const { PROTEGIDOS } = require('./catalogoAdminControllers.js').validacion;
const protegidosSQL = PROTEGIDOS.map(()=>'?').join(',');

// =============================================
// LISTAR JUEGOS ACTIVOS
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
                id_juego,
                nombre,
                descripcion,
                activo
            FROM juegos
            WHERE activo = TRUE
            ORDER BY id_juego
        `;

        conn.query(sql, (err, juegos) => {

            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    mensaje: 'Error al consultar los juegos'
                });
            }

            res.json(juegos);
        });
    });
};

// =============================================
// CONSULTAR JUEGO Y SUS VARIANTES
// =============================================

controller.consultar = (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
        return res.status(400).json({
            mensaje: 'Identificador de juego invalido'
        });
    }

    req.getConnection((err, conn) => {

        if (err) {
            console.error(err.message);

            return res.status(500).json({
                mensaje: 'Error de conexion a MySQL'
            });
        }

        const sqlJuego = `
            SELECT
                id_juego,
                nombre,
                descripcion,
                reglas,
                activo
            FROM juegos
            WHERE id_juego = ?
            AND activo = TRUE
        `;

        conn.query(sqlJuego, [id], (err, juegos) => {

            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    mensaje: 'Error al consultar el juego'
                });
            }

            if (juegos.length === 0) {
                return res.status(404).json({
                    mensaje: 'Juego no encontrado'
                });
            }

            const sqlVariantes = `
                SELECT
                    id_variante,
                    nombre,
                    version,
                    reglas
                FROM variantes
                WHERE id_juego = ?
                AND activo = TRUE
                ORDER BY id_variante
            `;

            conn.query(sqlVariantes, [id], (err, variantes) => {

                if (err) {
                    console.error(err.message);

                    return res.status(500).json({
                        mensaje: 'Error al consultar las variantes'
                    });
                }

                res.json({
                    ...juegos[0],
                    variantes: variantes
                });
            });
        });
    });
};


// =============================================
// REGISTRAR NUEVO JUEGO
// =============================================

controller.guardar = (req, res) => {

    const { nombre, descripcion, reglas } = req.body ?? {};

    // Validar el nombre

    if (
        typeof nombre !== 'string' ||
        nombre.trim().length === 0 ||
        Array.from(nombre.trim()).length > 100
    ) {
        return res.status(400).json({
            mensaje: 'El nombre es obligatorio y debe tener un maximo de 100 caracteres'
        });
    }

    // Validar la descripcion

    if (
        descripcion != null &&
        (
            typeof descripcion !== 'string' ||
            Buffer.byteLength(descripcion, 'utf8') > 65535
        )
    ) {
        return res.status(400).json({
            mensaje: 'Descripcion invalida'
        });
    }

    // Validar las reglas

    if (
        reglas != null &&
        (
            typeof reglas !== 'string' ||
            Buffer.byteLength(reglas, 'utf8') > 65535
        )
    ) {
        return res.status(400).json({
            mensaje: 'Reglas invalidas'
        });
    }

    const nuevoJuego = {
        nombre: nombre.trim(),
        descripcion: descripcion?.trim() || null,
        reglas: reglas?.trim() || null
    };

    req.getConnection((err, conn) => {

        if (err) {
            console.error(err.message);

            return res.status(500).json({
                mensaje: 'Error de conexion a MySQL'
            });
        }

        const sql = `
            INSERT INTO juegos (
                nombre,
                descripcion,
                reglas,
                activo
            )
            VALUES (?, ?, ?, TRUE)
        `;

        conn.query(sql, [
            nuevoJuego.nombre,
            nuevoJuego.descripcion,
            nuevoJuego.reglas
        ], (err, resultado) => {

            if (err) {

                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({
                        mensaje: 'Ya existe un juego con ese nombre'
                    });
                }

                console.error(err.message);

                return res.status(500).json({
                    mensaje: 'Error al registrar el juego'
                });
            }

            res.status(201).json({
                mensaje: 'Juego registrado correctamente',
                id_juego: resultado.insertId,
                ...nuevoJuego,
                activo: 1
            });
        });
    });
};


// =============================================
// ACTUALIZAR JUEGO
// =============================================

controller.actualizar = (req, res) => {

    const id = Number(req.params.id);

    const { nombre, descripcion, reglas } = req.body ?? {};

    // Validar identificador

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return res.status(400).json({
            mensaje: 'Identificador de juego invalido'
        });
    }

    // Validar nombre

    if (
        typeof nombre !== 'string' ||
        nombre.trim().length === 0 ||
        Array.from(nombre.trim()).length > 100
    ) {
        return res.status(400).json({
            mensaje: 'El nombre es obligatorio y debe tener un maximo de 100 caracteres'
        });
    }

    // Validar descripcion

    if (
        descripcion != null &&
        (
            typeof descripcion !== 'string' ||
            Buffer.byteLength(descripcion, 'utf8') > 65535
        )
    ) {
        return res.status(400).json({
            mensaje: 'Descripcion invalida'
        });
    }

    // Validar reglas

    if (
        reglas != null &&
        (
            typeof reglas !== 'string' ||
            Buffer.byteLength(reglas, 'utf8') > 65535
        )
    ) {
        return res.status(400).json({
            mensaje: 'Reglas invalidas'
        });
    }

    const juegoActualizado = {
        nombre: nombre.trim(),
        descripcion: descripcion?.trim() || null,
        reglas: reglas?.trim() || null
    };

    // Obtener conexion

    req.getConnection((err, conn) => {

        if (err) {
            console.error(err.message);

            return res.status(500).json({
                mensaje: 'Error de conexion a MySQL'
            });
        }

        const sql = `
            UPDATE juegos
            SET
                nombre = ?,
                descripcion = ?,
                reglas = ?
            WHERE id_juego = ?
            AND activo = TRUE
            AND (nombre NOT IN (${protegidosSQL}) OR BINARY nombre = BINARY ?)
        `;

        conn.query(sql, [
            juegoActualizado.nombre,
            juegoActualizado.descripcion,
            juegoActualizado.reglas,
            id, ...PROTEGIDOS, juegoActualizado.nombre
        ], (err, resultado) => {

            if (err) {

                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({
                        mensaje: 'Ya existe un juego con ese nombre'
                    });
                }

                console.error(err.message);

                return res.status(500).json({
                    mensaje: 'Error al actualizar el juego'
                });
            }

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    mensaje: 'Juego no encontrado, inactivo o protegido contra este cambio'
                });
            }

            res.status(200).json({
                mensaje: 'Juego actualizado correctamente',
                id_juego: id,
                ...juegoActualizado,
                activo: 1
            });
        });
    });
};


// =============================================
// ELIMINACION LOGICA DE JUEGOS
// =============================================

controller.eliminar = (req, res) => {

    const id = Number(req.params.id);

    // Validar identificador

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return res.status(400).json({
            mensaje: 'Identificador de juego invalido'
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

        const sql = `
            UPDATE juegos
            SET activo = FALSE
            WHERE id_juego = ?
            AND activo = TRUE
            AND nombre NOT IN (${protegidosSQL})
        `;

        conn.query(sql, [id, ...PROTEGIDOS], (err, resultado) => {

            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    mensaje: 'Error al desactivar el juego'
                });
            }

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    mensaje: 'Juego no encontrado, inactivo o protegido contra este cambio'
                });
            }

            res.status(200).json({
                mensaje: 'Juego desactivado correctamente',
                id_juego: id,
                activo: 0
            });
        });
    });
};


module.exports = controller;

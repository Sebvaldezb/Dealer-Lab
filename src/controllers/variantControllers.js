
const controller = {};

// =============================================
// FUNCIONES AUXILIARES
// =============================================

function validarId(valor) {

    const id = Number(valor);

    return Number.isInteger(id) &&
           id > 0 &&
           id <= 2147483647;

}

function errorBaseDatos(res, err) {

    console.error(err.message);

    return res.status(500).json({
        mensaje: 'Error al consultar la base de datos'
    });

}

// =============================================
// LISTAR TODAS LAS VARIANTES ACTIVAS
// =============================================

controller.listar = (req, res) => {

    req.getConnection((err, conn) => {

        if (err) {
            return errorBaseDatos(res, err);
        }

        const sql = `
            SELECT
                v.id_variante,
                v.id_juego,
                j.nombre AS juego,
                v.nombre,
                v.version,
                v.activo
            FROM variantes v
            INNER JOIN juegos j
                ON v.id_juego = j.id_juego
            WHERE v.activo = TRUE
                AND j.activo = TRUE
            ORDER BY
                j.id_juego,
                v.nombre,
                v.version DESC
        `;

        conn.query(sql, (err, variantes) => {

            if (err) {
                return errorBaseDatos(res, err);
            }

            return res.status(200).json(variantes);

        });

    });

};

// =============================================
// LISTAR VARIANTES POR JUEGO
// =============================================

controller.listarPorJuego = (req, res) => {

    const idJuego = Number(req.params.idJuego);

    if (!validarId(idJuego)) {

        return res.status(400).json({
            mensaje: 'Identificador de juego invalido'
        });

    }

    req.getConnection((err, conn) => {

        if (err) {
            return errorBaseDatos(res, err);
        }

        const sqlJuego = `
            SELECT
                id_juego,
                nombre,
                descripcion
            FROM juegos
            WHERE id_juego = ?
                AND activo = TRUE
            LIMIT 1
        `;

        conn.query(sqlJuego, [idJuego], (err, juegos) => {

            if (err) {
                return errorBaseDatos(res, err);
            }

            if (juegos.length === 0) {

                return res.status(404).json({
                    mensaje: 'Juego no encontrado o inactivo'
                });

            }

            const sqlVariantes = `
                SELECT
                    id_variante,
                    id_juego,
                    nombre,
                    version,
                    reglas,
                    activo
                FROM variantes
                WHERE id_juego = ?
                    AND activo = TRUE
                ORDER BY nombre, version DESC
            `;

            conn.query(
                sqlVariantes,
                [idJuego],
                (err, variantes) => {

                    if (err) {
                        return errorBaseDatos(res, err);
                    }

                    return res.status(200).json({

                        juego: juegos[0],

                        total_variantes: variantes.length,

                        variantes: variantes

                    });

                }
            );

        });

    });

};

// =============================================
// CONSULTAR UNA VARIANTE ESPECIFICA
// =============================================

controller.consultar = (req, res) => {

    const id = Number(req.params.id);

    if (!validarId(id)) {

        return res.status(400).json({
            mensaje: 'Identificador de variante invalido'
        });

    }

    req.getConnection((err, conn) => {

        if (err) {
            return errorBaseDatos(res, err);
        }

        const sqlVariante = `
            SELECT
                v.id_variante,
                v.id_juego,
                j.nombre AS juego,
                v.nombre,
                v.version,
                v.reglas,
                v.activo
            FROM variantes v
            INNER JOIN juegos j
                ON v.id_juego = j.id_juego
            WHERE v.id_variante = ?
                AND v.activo = TRUE
                AND j.activo = TRUE
            LIMIT 1
        `;

        conn.query(
            sqlVariante,
            [id],
            (err, variantes) => {

                if (err) {
                    return errorBaseDatos(res, err);
                }

                if (variantes.length === 0) {

                    return res.status(404).json({
                        mensaje: 'Variante no encontrada o inactiva'
                    });

                }

                // Consultar los pagos de la variante

                const sqlPagos = `
                    SELECT
                        id_pago,
                        concepto,
                        numerador,
                        denominador,
                        condicion
                    FROM pagos
                    WHERE id_variante = ?
                    ORDER BY id_pago
                `;

                conn.query(
                    sqlPagos,
                    [id],
                    (err, pagos) => {

                        if (err) {
                            return errorBaseDatos(res, err);
                        }

                        return res.status(200).json({

                            ...variantes[0],

                            total_pagos: pagos.length,

                            pagos: pagos

                        });

                    }
                );

            }
        );

    });

};

// =============================================
// EXPORTAR CONTROLADOR
// =============================================

module.exports = controller;

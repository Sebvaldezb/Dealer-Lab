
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
// CONSULTA BASE DE LECCIONES
// =============================================

const consultaBase = `
    SELECT
        l.id_leccion,
        l.id_juego,
        j.nombre AS juego,
        l.id_variante,
        v.nombre AS variante,
        l.titulo,
        l.tipo,
        l.orden,
        l.version,
        l.activo
    FROM lecciones l
    INNER JOIN juegos j
        ON l.id_juego = j.id_juego
    LEFT JOIN variantes v
        ON l.id_variante = v.id_variante
        AND l.id_juego = v.id_juego
    WHERE l.activo = TRUE
        AND j.activo = TRUE
        AND (
            l.id_variante IS NULL
            OR v.activo = TRUE
        )
`;

// =============================================
// LISTAR TODAS LAS LECCIONES ACTIVAS
// =============================================

controller.listar = (req, res) => {

    req.getConnection((err, conn) => {

        if (err) {
            return errorBaseDatos(res, err);
        }

        const sql = `
            ${consultaBase}
            ORDER BY
                l.id_juego,
                l.orden,
                l.id_leccion
        `;

        conn.query(sql, (err, lecciones) => {

            if (err) {
                return errorBaseDatos(res, err);
            }

            return res.status(200).json(lecciones);

        });

    });

};

// =============================================
// LISTAR LECCIONES POR JUEGO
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

            const sqlLecciones = `
                ${consultaBase}
                AND l.id_juego = ?
                ORDER BY l.orden, l.id_leccion
            `;

            conn.query(
                sqlLecciones,
                [idJuego],
                (err, lecciones) => {

                    if (err) {
                        return errorBaseDatos(res, err);
                    }

                    return res.status(200).json({

                        juego: juegos[0],

                        total_lecciones: lecciones.length,

                        lecciones: lecciones

                    });

                }
            );

        });

    });

};

// =============================================
// LISTAR LECCIONES POR VARIANTE
// =============================================

controller.listarPorVariante = (req, res) => {

    const idVariante = Number(req.params.idVariante);

    if (!validarId(idVariante)) {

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
                v.version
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
            [idVariante],
            (err, variantes) => {

                if (err) {
                    return errorBaseDatos(res, err);
                }

                if (variantes.length === 0) {

                    return res.status(404).json({
                        mensaje: 'Variante no encontrada o inactiva'
                    });

                }

                const variante = variantes[0];

                // Recuperar contenido general y especifico

                const sqlLecciones = `
                    ${consultaBase}
                    AND l.id_juego = ?
                    AND (
                        l.id_variante IS NULL
                        OR l.id_variante = ?
                    )
                    ORDER BY l.orden, l.id_leccion
                `;

                conn.query(
                    sqlLecciones,
                    [
                        variante.id_juego,
                        idVariante
                    ],
                    (err, lecciones) => {

                        if (err) {
                            return errorBaseDatos(res, err);
                        }

                        return res.status(200).json({

                            variante: variante,

                            total_lecciones: lecciones.length,

                            lecciones: lecciones

                        });

                    }
                );

            }
        );

    });

};

// =============================================
// CONSULTAR CONTENIDO COMPLETO DE UNA LECCION
// =============================================

controller.consultar = (req, res) => {

    const id = Number(req.params.id);

    if (!validarId(id)) {

        return res.status(400).json({
            mensaje: 'Identificador de leccion invalido'
        });

    }

    req.getConnection((err, conn) => {

        if (err) {
            return errorBaseDatos(res, err);
        }

        const sql = `
            SELECT
                l.id_leccion,
                l.id_juego,
                j.nombre AS juego,
                l.id_variante,
                v.nombre AS variante,
                l.titulo,
                l.tipo,
                l.contenido,
                l.orden,
                l.version,
                l.activo
            FROM lecciones l
            INNER JOIN juegos j
                ON l.id_juego = j.id_juego
            LEFT JOIN variantes v
                ON l.id_variante = v.id_variante
                AND l.id_juego = v.id_juego
            WHERE l.id_leccion = ?
                AND l.activo = TRUE
                AND j.activo = TRUE
                AND (
                    l.id_variante IS NULL
                    OR v.activo = TRUE
                )
            LIMIT 1
        `;

        conn.query(sql, [id], (err, lecciones) => {

            if (err) {
                return errorBaseDatos(res, err);
            }

            if (lecciones.length === 0) {

                return res.status(404).json({
                    mensaje: 'Leccion no encontrada o inactiva'
                });

            }

            return res.status(200).json(lecciones[0]);

        });

    });

};

// =============================================
// EXPORTAR CONTROLADOR
// =============================================

module.exports = controller;

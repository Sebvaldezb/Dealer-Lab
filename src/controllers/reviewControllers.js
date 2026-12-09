'use strict';
const blackjack = require('../data/flashcardsBlackjack.json');
const holdem = require('../data/flashcardsHoldem.json');
const { VALORACIONES, planificar } = require('../services/repasoEspaciado.js');
function crearControlador(tarjetas) {
const ids = new Set(tarjetas.map(t => t.id));
const controller = {};
const columnas = `id_tarjeta, racha, total_repasos, errores, ultima_valoracion,
    TIMESTAMPDIFF(SECOND, '1970-01-01 00:00:00', proxima_revision)*1000 AS proxima_ms,
    proxima_revision <= UTC_TIMESTAMP() AS pendiente`;
const fallo = (res, err) => { console.error('Repaso académico:', err.message); return res.status(500).json({mensaje:'No fue posible consultar o guardar el repaso.'}); };
const conflicto = res => res.status(409).json({mensaje:'La tarjeta cambió o aún no está programada. Actualiza el repaso.'});
controller.listar = (req, res) => {
    req.getConnection((err, conn) => {
        if (err) return fallo(res, err);
        conn.query(`SELECT ${columnas} FROM repaso_tarjetas WHERE id_usuario=?`, [req.usuario.id_usuario], (err, filas) => {
            if (err) return fallo(res, err);
            return res.json({ tarjetas, estados: filas.filter(f => ids.has(f.id_tarjeta)), ahora_ms: Date.now() });
        });
    });
};
controller.valorar = (req, res) => {
    const id = req.params.id;
    const {valoracion, revision} = req.body || {};
    if (!ids.has(id) || !VALORACIONES.includes(valoracion) || !Number.isSafeInteger(revision) || revision < 0 || revision >= 2147483647) return res.status(400).json({mensaje:'Tarjeta, revisión o valoración inválida.'});
    const usuario = req.usuario.id_usuario;
    req.getConnection((err, conn) => {
        if (err) return fallo(res, err);
        conn.query(`SELECT ${columnas} FROM repaso_tarjetas WHERE id_usuario=? AND id_tarjeta=?`, [usuario,id], (err, filas) => {
            if (err) return fallo(res, err);
            const anterior = filas[0];
            if ((anterior ? Number(anterior.total_repasos) : 0) !== revision || (anterior && Number(anterior.pendiente) !== 1)) return conflicto(res);
            const {racha, minutos, error} = planificar(anterior, valoracion);
            const terminar = (err, resultado) => {
                if (err?.code === 'ER_DUP_ENTRY') return conflicto(res);
                if (err) return fallo(res, err);
                if (resultado.affectedRows !== 1) return conflicto(res);
                conn.query(`SELECT ${columnas} FROM repaso_tarjetas WHERE id_usuario=? AND id_tarjeta=?`, [usuario,id], (err, registros) => {
                    if (err) return fallo(res, err);
                    return res.json({ estado: registros[0], intervalo_minutos: minutos });
                });
            };
            if (!anterior) {
                return conn.query(`INSERT INTO repaso_tarjetas (id_usuario,id_tarjeta,racha,total_repasos,errores,ultima_valoracion,ultima_revision,proxima_revision) VALUES (?,?,?,1,?,?,UTC_TIMESTAMP(),DATE_ADD(UTC_TIMESTAMP(),INTERVAL ? MINUTE))`, [usuario,id,racha,error,valoracion,minutos], terminar);
            }
            // Compare-and-swap: evita doble valoración por peticiones concurrentes.
            return conn.query(`UPDATE repaso_tarjetas SET racha=?,total_repasos=total_repasos+1,errores=errores+?,ultima_valoracion=?,ultima_revision=UTC_TIMESTAMP(),proxima_revision=DATE_ADD(UTC_TIMESTAMP(),INTERVAL ? MINUTE) WHERE id_usuario=? AND id_tarjeta=? AND total_repasos=? AND proxima_revision<=UTC_TIMESTAMP()`, [racha,error,valoracion,minutos,usuario,id,revision], terminar);
        });
    });
};
return controller;
}
const bj = crearControlador(blackjack);
const he = crearControlador(holdem);
module.exports = {...bj, listarHoldem: he.listar, valorarHoldem: he.valorar};

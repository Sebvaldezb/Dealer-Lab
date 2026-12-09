'use strict';
// Los datos académicos pertenecen al usuario autenticado: no deben almacenarse en cachés HTTP.
module.exports = function noStoreAcademico(req, res, next) {
    res.set('Cache-Control', 'no-store');
    next();
};

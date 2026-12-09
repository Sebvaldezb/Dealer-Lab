'use strict';

const path = require('node:path');
const fs = require('node:fs');

// Rutas declaradas por BrowserRouter en src/views/home.jsx.
// Los recursos inexistentes y los endpoints no deben recibir index.html.
function esRutaFrontend(ruta) {
    return typeof ruta === 'string' && (
        ruta === '/' ||
        /^\/(?:login|dashboard|admin)\/?$/i.test(ruta) ||
        /^\/academia(?:\/[^/.]+(?:\/leccion\/[^/.]+)?)?\/?$/i.test(ruta)
    );
}

function montarFrontendCompilado(app, express, directorio = path.resolve(__dirname, '../../dist')) {
    const index = path.join(directorio, 'index.html');

    // Solo se publica dist; nunca src, .env ni los scripts de la raíz.
    app.use(express.static(directorio, {
        index: false,
        redirect: false,
        dotfiles: 'ignore',
        setHeaders(res) {
            res.setHeader('X-Content-Type-Options', 'nosniff');
            // Evita reutilizar un HTML que referencia recursos de una compilación anterior.
            res.setHeader('Cache-Control', 'no-cache');
        }
    }));

    app.use((req, res, next) => {
        if (!['GET', 'HEAD'].includes(req.method) || !esRutaFrontend(req.path) || !req.accepts('html')) {
            return next();
        }
        res.set('Cache-Control', 'no-store');
        res.set('X-Content-Type-Options', 'nosniff');
        if (!fs.existsSync(index)) {
            return res.status(503).json({ mensaje: 'Frontend no compilado. Ejecuta npm run build o utiliza Vite en desarrollo.' });
        }
        return res.sendFile(index, { cacheControl: false });
    });
}

module.exports = { esRutaFrontend, montarFrontendCompilado };

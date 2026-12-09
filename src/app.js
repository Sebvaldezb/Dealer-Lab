
require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const conexion = require('express-myconnection');
const mysql = require('mysql2');

const gameRoutes = require('./routes/gameRoutes.js');
const authRoutes = require('./routes/authRoutes.js');
const userRoutes = require('./routes/userRoutes.js');
const variantRoutes = require('./routes/variantRoutes.js');
const lessonRoutes = require('./routes/lessonRoutes.js');
const progressRoutes = require('./routes/progressRoutes.js');
const reviewRoutes = require('./routes/reviewRoutes.js');
const competencyRoutes = require('./routes/competencyRoutes.js');
const instructorRoutes = require('./routes/instructorRoutes.js');

const app = express();

// =============================================
// CONFIGURACION DEL SERVIDOR
// =============================================

app.set('port', Number(process.env.PORT) || 4000);

app.disable('x-powered-by');

// Todas las respuestas API (incluido login) contienen datos dinámicos.
const { cabecerasApi, manejarErrorApi } = require('./middlewares/seguridadApi.js');
app.use('/api', cabecerasApi);

// =============================================
// CONEXION A MYSQL
// =============================================

app.use(conexion(mysql, {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME
}, 'pool'));

app.use(
    '/api/entrenamiento',
    require('./routes/trainingRoutes.js')
);

// =============================================
// MIDDLEWARE
// =============================================

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// =============================================
// RUTAS DE LA API
// =============================================

app.use('/api/catalogo-admin', require('./routes/catalogoAdminRoutes.js'));
app.use('/api/juegos', gameRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', userRoutes);
app.use('/api/cuentas', require('./routes/cuentasRoutes.js'));
app.use('/api/variantes', variantRoutes);
app.use('/api/lecciones', lessonRoutes);
app.use('/api/progreso', progressRoutes);
app.use('/api/repaso', reviewRoutes);
app.use('/api/competencias', competencyRoutes);
app.use('/api/instructor', instructorRoutes);


// =============================================
// ESTADO DEL SERVIDOR
// =============================================

app.get('/api/health', (req, res) => {

    res.status(200).json({
        estado: 'ok'
    });

});

// =============================================
// ENDPOINTS DE API NO ENCONTRADOS
// =============================================

app.use('/api', (req, res) => {

    res.status(404).json({
        mensaje: 'Endpoint no encontrado'
    });

});

// Errores del parser o de Express: respuesta JSON sin detalles internos.
app.use('/api', manejarErrorApi);

// El frontend se sirve después de la API: nunca sustituye errores API por HTML.
const { montarFrontendCompilado } = require('./middlewares/frontendCompilado.js');
montarFrontendCompilado(app, express);


// =============================================
// INICIAR SERVIDOR
// =============================================

app.listen(app.get('port'), () => {

    console.log('Escuchando en puerto -> ', app.get('port'));

});

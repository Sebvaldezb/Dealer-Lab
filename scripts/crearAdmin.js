
require('dotenv').config();

const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

// =============================================
// CREAR ADMINISTRADOR INICIAL
// =============================================

async function crearAdmin() {

    let conn;

    try {

        const nombre = process.env.ADMIN_NOMBRE?.trim();
        const correo = process.env.ADMIN_CORREO?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        // Validar datos

        if (!nombre || Array.from(nombre).length > 120) {
            throw new Error('Nombre invalido');
        }

        if (
            !correo ||
            correo.length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)
        ) {
            throw new Error('Correo invalido');
        }

        if (
            !password ||
            password.length < 12 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            throw new Error(
                'La contrasena debe tener al menos 12 caracteres y un maximo de 72 bytes'
            );
        }

        // Conectar a MySQL

        conn = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            port: Number(process.env.DB_PORT),
            database: process.env.DB_NAME
        });

        // Generar hash de la contrasena

        const passwordHash = await bcrypt.hash(password, 12);

        // Registrar administrador

        const sql = `
            INSERT INTO usuarios (
                nombre,
                correo,
                password_hash,
                rol,
                activo
            )
            VALUES (?, ?, ?, 'administrador', TRUE)
        `;

        const [resultado] = await conn.execute(sql, [
            nombre,
            correo,
            passwordHash
        ]);

        console.log('Administrador creado correctamente');
        console.log('ID:', resultado.insertId);
        console.log('Nombre:', nombre);
        console.log('Correo:', correo);
        console.log('Rol: administrador');

    } catch (err) {

        if (err.code === 'ER_DUP_ENTRY') {
            console.error('El correo ya esta registrado');
        } else {
            console.error('Error:', err.message);
        }

        process.exitCode = 1;

    } finally {

        if (conn) {
            await conn.end();
        }
    }
}

crearAdmin();

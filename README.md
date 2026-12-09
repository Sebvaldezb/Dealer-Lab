# DealerLab V1.0 — Entrega técnica DIGVE 15.8

Instituto Tecnológico de Mexicali · Programación Web · Sebastián Valdez

Sistema educativo de capacitación y evaluación de dealers, sin apuestas reales. Node.js/Express, React/Vite, MySQL 8, MVC con servicios y consultas SQL, API REST, JWT y bcrypt. Express sirve React compilado y API desde el mismo contenedor.

## Instalación para el docente (Windows PowerShell)

Requisitos: Docker Desktop iniciado con contenedores Linux, Docker Compose, Node.js 22 (22.13+), npm y acceso al registro npm y Docker Hub. Postman de escritorio opcional. No requiere MySQL local ni npm ci en el host para desplegar.

Extraer el ZIP en una carpeta nueva y abrir PowerShell dentro de `DealerLab`, donde están package.json y docker-compose.yml. Comprobar que Docker esté activo y los puertos 4001 y 3307 libres. No borrar recursos existentes.

```powershell
docker --version
docker compose version
docker ps -a
Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -in @(4001,3307) }
```

Preparar una sola vez y levantar:

```powershell
node scripts/prepararCompose.cjs --entrega
docker compose --env-file .dealerlab-limpio/compose.env config --quiet
docker compose --env-file .dealerlab-limpio/compose.env up -d --build
```

El preparador rechaza colisiones de nombres; genera secretos propios y SQL ordenados. Compose crea la red bridge red01, volumen dealerlab_mysql_data, MySQL mysql01 (3307 externo, 3306 interno) y appContainer (imagen app01:1, 4001 externo, 4000 interno). La primera carga ejecuta 23 SQL con seis guardas, verifica 19 tablas y contenidos, restringe permisos y escribe un marcador. Express espera MySQL saludable. No ejecutar Vite ni npm start en Windows.

```powershell
docker compose --env-file .dealerlab-limpio/compose.env ps
docker logs --tail 100 mysql01
Invoke-RestMethod http://127.0.0.1:4001/api/health
```

Buscar `DIGVE 15.6: SQL verificado: 23 scripts; 19 tablas.` y health `ok`. Health comprueba HTTP; MySQL saludable y login comprueban acceso a datos. Si falla la inicialización, revisar logs; no repetir SQL sobre datos parciales ni borrar volúmenes.

Crear administrador una sola vez con contraseña propia (mínimo 12 caracteres, máximo 72 bytes):

```powershell
$env:ADMIN_NOMBRE = 'Administrador DealerLab'
$env:ADMIN_CORREO = 'admin@dealerlab.example'
$clave = Read-Host 'Contraseña del administrador' -AsSecureString
try {
    $env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $clave).Password
    docker exec -e ADMIN_NOMBRE -e ADMIN_CORREO -e ADMIN_PASSWORD appContainer node scripts/crearAdmin.js
} finally {
    Remove-Item Env:ADMIN_NOMBRE,Env:ADMIN_CORREO,Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue
    Remove-Variable clave -ErrorAction SilentlyContinue
}
```

Abrir http://localhost:4001 e iniciar sesión. Se puede registrar un participante desde la interfaz o administración.

## Uso posterior

```powershell
docker compose --env-file .dealerlab-limpio/compose.env stop
docker compose --env-file .dealerlab-limpio/compose.env up -d
```

`down` retira contenedores y red administrada, conserva el volumen; `up -d` los recrea. **No usar down -v.** Conservar `.dealerlab-limpio` junto al volumen y no regenerarla si existen datos. No compartir credenciales, tokens ni respaldos.

## Pruebas

- `npm ci` y `npm test` si se quiere ejecutar el runner Node en el host; se esperan 158 pruebas aprobadas. Docker compila React durante la construcción.
- Importar los dos JSON de `postman/`, seleccionar `DealerLab 15.7 — ENTREGA 4001`, introducir correo y contraseña del administrador únicamente como valores locales. Ejecutar toda la colección en orden, localmente, una iteración, Keep variable values desactivado. Esperar 24/24. Crea un juego y un participante sintéticos que desactiva al terminar. Borrar contraseña local después; no exportar secretos ni respuestas de login. No ejecutar sobre datos de trabajo sin autorización.
- Persistencia: `node scripts/verificarPersistencia.cjs` después de Postman, anotar filas. Ejecutar `docker compose --env-file .dealerlab-limpio/compose.env down`, luego `docker compose --env-file .dealerlab-limpio/compose.env up -d --no-build`. Repetir la consulta y comparar IDs y estados. Comprobar volumen con `docker volume ls`.

## Estructura

- src/app.js, routes, controllers, middlewares, services: API y dominio; src/views: React; src/data: contenidos.
- database.sql, scripts/Academia, scripts/entrenamiento: esquema y datos iniciales.
- Dockerfile, .dockerignore, docker-compose.yml: despliegue.
- scripts/prepararCompose.cjs y scripts/crearAdmin.js: instalación; otros auxiliares históricos se conservan porque el instalador y las pruebas reutilizan funciones. No ejecutarlos para esta instalación.
- pruebas/, postman/, docs/: pruebas y evidencias. Este README sustituye las instrucciones antiguas. Los archivos históricos no son configuraciones activas de entrega.

## Estado y límites

El desarrollador validó localmente el perfil aislado --ensayo (4002/3310), 23 SQL, 158 pruebas Node, 24 pruebas Postman y persistencia tras recrear contenedores. En 15.8 se renombró la configuración limpia a docker-compose.yml, se adaptaron dos referencias de pruebas estáticas y los destinos Postman y del verificador al perfil docente (4001). No se modificaron SQL, dependencias, motores, controladores ni interfaz. El perfil --entrega debe comprobarse en una computadora con recursos libres; no ejecutarlo en el entorno actual del desarrollador, que tiene nombres ocupados. El perfil --ensayo sigue disponible para una copia independiente con recursos libres y comandos ajustados a 4002/3310. Estas pruebas no representan cobertura total ni certificación comercial.

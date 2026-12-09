<div align="center">

<img src="src/views/assets/casino/hero-casino.webp" alt="DealerLab: cartas y fichas en ambiente de casino morado" width="100%" />

# DealerLab V1.0

**Plataforma web de capacitación y evaluación de dealers de casino**

Proyecto académico Full Stack · Programación Web · Instituto Tecnológico de Mexicali

![Versión 1.0](https://img.shields.io/badge/versi%C3%B3n-1.0-7C3AED?style=flat-square)
![Node.js 22](https://img.shields.io/badge/Node.js-22-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-303030?style=flat-square&logo=express&logoColor=white)
![MySQL 8](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)

[Conoce DealerLab](#acerca-de-dealerlab) · [Galería](#vista-de-la-aplicación) · [Instalación para el docente](#instalación-para-el-docente) · [Arquitectura](#arquitectura) · [Pruebas](#pruebas-y-evidencias)

</div>

---

## Acerca de DealerLab

DealerLab reúne teoría, práctica interactiva, simulaciones de procedimientos de casino y evaluación de competencias en un único sistema de información. Permite practicar cálculo mental, resolución de manos y manejo de procedimientos, registrar resultados y consultar el progreso individual.

La aplicación está dirigida a participantes e instructores. Su desarrollo aplica los conocimientos de Programación Web mediante arquitectura MVC adaptada a React, operaciones CRUD, una API REST, persistencia relacional y despliegue reproducible con Docker Compose. Es una aplicación educativa: **no opera apuestas de dinero real**.

### Funcionalidades

| Módulo | Descripción |
| :--- | :--- |
| Academia | Lecciones de Blackjack y Texas Hold'em, laboratorios y repaso de contenidos. |
| Entrenamiento | Sumas, pagos 3:2, resolución de manos y mesas, ejercicios de ruleta y póker, prácticas de fichas y cartas. |
| Simulación de Blackjack | Mesa interactiva con jugadores virtuales, procedimientos, fichas y bonos. |
| Evaluaciones | Evaluación digital calificada en el servidor y protocolos físicos supervisados. |
| Rendimiento | Historial, estadísticas, precisión y perfil de competencias. |
| Administración | Gestión de usuarios y catálogos, bajas lógicas y seguimiento de participantes. |

### Roles

| Participante | Administrador |
| :--- | :--- |
| Consulta contenidos, practica y realiza evaluaciones. | Gestiona cuentas, catálogos y seguimiento de participantes. |
| Consulta sus resultados y progreso. | Consulta resultados y supervisa las evaluaciones que corresponden a su rol. |

## Vista de la aplicación

Capturas reales de DealerLab V1.0 en la instalación local de demostración.

### Inicio de sesión

<div align="center">
  <img src="docs/screenshots/01-login.png" alt="Pantalla de inicio de sesión de DealerLab" width="100%" />
</div>

### Paneles y academia

| Dashboard del participante | Panel administrativo |
| :---: | :---: |
| ![Dashboard del participante](docs/screenshots/02-dashboard-participante.png) | ![Panel administrativo](docs/screenshots/04-administracion.png) |
| **Academia** | **Entrenador de pagos 3:2** |
| ![Academia](docs/screenshots/03-academia.png) | ![Entrenador de pagos](docs/screenshots/06-pagos-blackjack.png) |

### Simulador profesional de Blackjack

Mesa de siete posiciones, con apuestas simuladas, fichas, jugadores virtuales y procedimientos de dealer.

<div align="center">
  <img src="docs/screenshots/05-simulador-blackjack.png" alt="Mesa profesional de Blackjack en fase de apuestas" width="100%" />
</div>

### Evaluación y seguimiento

| Evaluación digital | Historial y estadísticas |
| :---: | :---: |
| ![Evaluación digital](docs/screenshots/07-evaluacion.png) | ![Historial y estadísticas](docs/screenshots/08-rendimiento.png) |

---

## Instalación para el docente

> **Acceso rápido:** una vez preparados los archivos locales, Docker Compose construye e inicia los servicios. No se necesita instalar MySQL ni ejecutar Vite en el equipo anfitrión.

### 1. Requisitos previos

- Windows y PowerShell.
- Docker Desktop iniciado en modo de contenedores Linux, con Docker Compose.
- Node.js 22 (22.13 o posterior) y npm.
- Acceso a Docker Hub y al registro de npm durante la construcción.
- Postman de escritorio (opcional, para pruebas de integración).

No requiere MySQL local ni `npm ci` en el host para desplegar.

### 2. Obtener el proyecto y comprobar Docker

Descargar el repositorio mediante **Code → Download ZIP** (o clonarlo con Git), extraerlo y abrir PowerShell en la carpeta que contiene `package.json` y `docker-compose.yml`. Si se utiliza el ZIP de entrega técnica, abrir la carpeta `DealerLab` que contiene esos mismos archivos.

Comprobar que Docker esté activo y los puertos 4001 y 3307 libres. No borrar recursos existentes.

```powershell
docker --version
docker compose version
docker ps -a
Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -in @(4001,3307) }
```

Si hay contenedores, redes o volúmenes con nombres de esta práctica, detener el procedimiento y revisar las colisiones; no eliminar recursos ajenos.

### 3. Preparar credenciales y construir

Preparar una sola vez y levantar:

```powershell
node scripts/prepararCompose.cjs --entrega
docker compose --env-file .dealerlab-limpio/compose.env config --quiet
docker compose --env-file .dealerlab-limpio/compose.env up -d --build
```

El preparador rechaza colisiones de nombres; genera secretos propios y SQL ordenados. Compose crea la red bridge red01, volumen dealerlab_mysql_data, MySQL mysql01 (3307 externo, 3306 interno) y appContainer (imagen app01:1, 4001 externo, 4000 interno). La primera carga ejecuta 23 SQL con seis guardas, verifica 19 tablas y contenidos, restringe permisos y escribe un marcador. Express espera MySQL saludable. No ejecutar Vite ni npm start en Windows.

### 4. Verificar el arranque

```powershell
docker compose --env-file .dealerlab-limpio/compose.env ps
docker logs --tail 100 mysql01
Invoke-RestMethod http://127.0.0.1:4001/api/health
```

Buscar `DIGVE 15.6: SQL verificado: 23 scripts; 19 tablas.` y health `ok`. Health comprueba HTTP; MySQL saludable y login comprueban acceso a datos. Si falla la inicialización, revisar logs; no repetir SQL sobre datos parciales ni borrar volúmenes.

### 5. Crear la cuenta administradora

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

### 6. Abrir DealerLab

Acceder a **[http://localhost:4001](http://localhost:4001)** e iniciar sesión con `admin@dealerlab.example` y la contraseña recién establecida. Se puede registrar un participante desde la interfaz o administración.

> No utilizar el perfil `--entrega` en el entorno de ensayo que ya ocupa los nombres de Docker de la práctica. El instalador debe ejecutarse en una copia limpia, con recursos libres.

## Uso posterior

```powershell
docker compose --env-file .dealerlab-limpio/compose.env stop
docker compose --env-file .dealerlab-limpio/compose.env up -d
```

`down` retira contenedores y red administrada, conserva el volumen; `up -d` los recrea. **No usar down -v.** Conservar `.dealerlab-limpio` junto al volumen y no regenerarla si existen datos. No compartir credenciales, tokens ni respaldos.

## Arquitectura

El navegador consume la interfaz React compilada y la API REST desde Express. El backend contiene rutas, middleware, controladores y servicios de dominio; MySQL almacena los datos mediante consultas SQL. No se utiliza un ORM: MVC se implementa mediante la separación de responsabilidades y la persistencia relacional.

```mermaid
flowchart LR
    B["Navegador · localhost:4001"] --> A
    subgraph D["Docker Compose · red01"]
        A["appContainer · app01:1<br/>Express + React dist · 4000"]
        M[("mysql01 · MySQL 8.0<br/>3306")]
        A -->|SQL| M
        M --- V["dealerlab_mysql_data<br/>/var/lib/mysql"]
    end
```

| Recurso | Configuración de entrega |
| :--- | :--- |
| Aplicación | `appContainer` · `app01:1` · `127.0.0.1:4001 → 4000` |
| MySQL | `mysql01` · `mysql:8.0` · `127.0.0.1:3307 → 3306` |
| Red | `red01` (bridge) |
| Volumen | `dealerlab_mysql_data` |
| Inicialización | 23 SQL ordenados, 19 tablas, validación de datos y permisos |

### Tecnologías

- **Frontend:** React, Vite, Tailwind CSS, Chart.js.
- **Backend:** Node.js, Express, mysql2, express-myconnection.
- **Datos:** MySQL 8.0, modelo relacional, consultas parametrizadas donde corresponde.
- **Seguridad:** JWT, bcrypt, middleware y control de acceso por roles.
- **Infraestructura:** Dockerfile de múltiples etapas, Docker Compose, red bridge y volumen persistente.
- **Validación:** Node.js Test Runner y Postman.

## Pruebas y evidencias

| Indicador | Resultado registrado |
| :--- | ---: |
| Pruebas Node.js | 158/158 |
| Pruebas de integración Postman | 24/24 |
| Scripts SQL de instalación limpia | 23/23 |
| Tablas de la base de datos | 19 |
| Operaciones API REST documentadas | 75 |
| Persistencia al recrear contenedores | Comprobada |

<details>
<summary><strong>Ver evidencia real de Postman</strong></summary>

<br />

<img src="docs/evidencias/15.7_Postman_24_de_24.webp" alt="Postman: 24 pruebas aprobadas, cero fallidas, en la instalación limpia 4002" width="720" />

Validación local del perfil aislado: 24 solicitudes, 0 fallos. La imagen es una captura real del Collection Runner.

</details>

### Reproducir las pruebas

- `npm ci` y `npm test` si se quiere ejecutar el runner Node en el host; se esperan 158 pruebas aprobadas. Docker compila React durante la construcción.
- Importar los dos JSON de `postman/`, seleccionar `DealerLab 15.7 — ENTREGA 4001`, introducir correo y contraseña del administrador únicamente como valores locales. Ejecutar toda la colección en orden, localmente, una iteración, Keep variable values desactivado. Esperar 24/24. Crea un juego y un participante sintéticos que desactiva al terminar. Borrar contraseña local después; no exportar secretos ni respuestas de login. No ejecutar sobre datos de trabajo sin autorización.
- Persistencia: `node scripts/verificarPersistencia.cjs` después de Postman, anotar filas. Ejecutar `docker compose --env-file .dealerlab-limpio/compose.env down`, luego `docker compose --env-file .dealerlab-limpio/compose.env up -d --no-build`. Repetir la consulta y comparar IDs y estados. Comprobar volumen con `docker volume ls`.

## Estructura del repositorio

```text
DealerLab/
├── src/
│   ├── app.js
│   ├── controllers/
│   ├── routes/
│   ├── middlewares/
│   ├── services/
│   └── views/
├── scripts/
├── pruebas/
├── postman/
├── docs/
├── database.sql
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .env.example
├── package.json
├── package-lock.json
└── README.md
```

- src/app.js, routes, controllers, middlewares, services: API y dominio; src/views: React; src/data: contenidos.
- database.sql, scripts/Academia, scripts/entrenamiento: esquema y datos iniciales.
- Dockerfile, .dockerignore, docker-compose.yml: despliegue.
- scripts/prepararCompose.cjs y scripts/crearAdmin.js: instalación; otros auxiliares históricos se conservan porque el instalador y las pruebas reutilizan funciones. No ejecutarlos para esta instalación.
- pruebas/, postman/, docs/: pruebas y evidencias. Este README sustituye las instrucciones antiguas. Los archivos históricos no son configuraciones activas de entrega.

## Estado y límites

El desarrollador validó localmente el perfil aislado --ensayo (4002/3310), 23 SQL, 158 pruebas Node, 24 pruebas Postman y persistencia tras recrear contenedores. En 15.8 se renombró la configuración limpia a docker-compose.yml, se adaptaron dos referencias de pruebas estáticas y los destinos Postman y del verificador al perfil docente (4001). No se modificaron SQL, dependencias, motores, controladores ni interfaz. El perfil --entrega debe comprobarse en una computadora con recursos libres; no ejecutarlo en el entorno actual del desarrollador, que tiene nombres ocupados. El perfil --ensayo sigue disponible para una copia independiente con recursos libres y comandos ajustados a 4002/3310. Estas pruebas no representan cobertura total ni certificación comercial.


## Autor

**Sebastián Valdez** · Ingeniería en Sistemas Computacionales

Instituto Tecnológico de Mexicali · Programación Web

Desarrollo Incremental Guiado con Validación por Etapas (DIGVE). Proyecto académico V1.0, diciembre de 2026.

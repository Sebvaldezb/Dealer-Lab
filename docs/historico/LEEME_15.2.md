# DealerLab — DIGVE 15.2 · React compilado desde Express

Aplicar sobre la copia `DealerLab_V1_Ensayo` validada en 14.2.1. No reemplazar `.env`, SQL, dependencias ni contenedores. Detener Vite y Express antes de extraer el parche. Archivos: `src/app.js`, `src/middlewares/frontendCompilado.js`, `pruebas/frontendCompilado.test.cjs` y este documento.

1. `npm run build` genera `dist/index.html` y los recursos.
2. `npm start` inicia Express en el puerto 4000 (conservar terminal abierta).
3. Abrir `http://127.0.0.1:4000`. No iniciar Vite para esta comprobación.
4. En otra terminal PowerShell comprobar:
   - `Invoke-RestMethod http://127.0.0.1:4000/api/health` → estado ok.
   - `(Invoke-WebRequest -UseBasicParsing http://127.0.0.1:4000/login).StatusCode` → 200.
   - `(Invoke-WebRequest -UseBasicParsing http://127.0.0.1:4000/admin).StatusCode` → 200 (solo shell React, no autoriza acciones API).
   - `npm test` → 141 pruebas previstas (135 anteriores + 6 nuevas).
5. Iniciar sesión, recargar con Ctrl+R, acceder a academia y probar un ejercicio; verificar que no hay solicitudes fallidas a recursos. Comprobar administrador y participante.
6. Las rutas API desconocidas conservan 404 JSON; un recurso ausente en `/assets` debe responder 404, no index.html. En PowerShell, `try { Invoke-WebRequest -UseBasicParsing http://127.0.0.1:4000/api/no-existe } catch { [int]$_.Exception.Response.StatusCode }` y repetir con `/assets/no-existe.js`.

En desarrollo se conserva `npm run frontend` (Vite en 5173). Sin `dist`, las rutas web de Express devuelven 503 con instrucciones, mientras la API sigue disponible. Solo las rutas reales declaradas en `home.jsx` reciben index.html como respaldo; rutas ajenas y recursos inexistentes conservan 404. Se sirve únicamente `dist` y se evitan cachés obsoletas de archivos. El acceso al shell HTML no equivale a autorización: el backend conserva su autenticación y permisos.

No se incorpora todavía Dockerfile ni Compose; primero validar este paso localmente. Las pruebas nuevas usan dobles de middleware y no sustituyen una prueba real HTTP ni compilación Vite.

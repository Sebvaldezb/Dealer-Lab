# DIGVE 15.6 — instalación limpia con Docker Compose

Este parche añade una configuración independiente; no reemplaza `docker-compose.yml` de 15.5 ni modifica entrenadores, API, SQL original o dependencias. Se requiere Node.js 22 en el host para preparar los archivos (sin npm install para ese paso), Docker local y Compose. El perfil de ensayo no utiliza los contenedores, redes, imágenes ni volúmenes anteriores.

## Ensayo en la computadora del desarrollador

1. Extraer en la raíz de DealerLab_V1_Ensayo. Se añade una exclusión a .gitignore. Mantener el ensayo 15.5 intacto.
2. Verificar que los puertos 4002 y 3310 no estén ocupados: `Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -in @(4002,3310) }`.
3. `node scripts/prepararCompose.cjs --ensayo` (una sola vez). Comprueba colisiones de nombres y crea `.dealerlab-limpio/` con credenciales aleatorias y SQL ordenados. No compartir ni incorporar esa carpeta al ZIP. Conservarla para reinicios y recuperación.
4. `docker compose --env-file .dealerlab-limpio/compose.env -f docker-compose.limpio.yml config --quiet`
5. `docker compose --env-file .dealerlab-limpio/compose.env -f docker-compose.limpio.yml up -d --build`
6. `docker compose --env-file .dealerlab-limpio/compose.env -f docker-compose.limpio.yml ps`
7. `docker logs --tail 100 mysql01-limpio` (buscar DIGVE 15.6: SQL verificado: 23 scripts; 19 tablas.). Si no aparece, detenerse y revisar el error. No repetir SQL sobre una base parcial ni borrar volúmenes.
8. `Invoke-RestMethod http://127.0.0.1:4002/api/health`
9. Crear administrador en PowerShell:

```powershell
$env:ADMIN_NOMBRE = 'Administrador Instalacion Limpia'
$env:ADMIN_CORREO = 'admin.limpio@dealerlab.example'
$clave = Read-Host 'Contraseña (12 caracteres mínimo)' -AsSecureString
try {
    $env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $clave).Password
    docker exec -e ADMIN_NOMBRE -e ADMIN_CORREO -e ADMIN_PASSWORD appContainer-limpio node scripts/crearAdmin.js
} finally {
    Remove-Item Env:ADMIN_NOMBRE,Env:ADMIN_CORREO,Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue
    Remove-Variable clave -ErrorAction SilentlyContinue
}
```

10. Entrar a http://localhost:4002. Crear participante. Ejecutar `down` y `up -d --no-build` con los mismos parámetros Compose de arriba. Verificar que persiste. `down` normal conserva el volumen (la red administrada se recrea). No usar `down -v`.
11. `npm test` en la instalación de desarrollo: se esperan 158 pruebas aprobadas (153 anteriores + 5).

## Perfil para entrega, solo en una instalación independiente

`node scripts/prepararCompose.cjs --entrega` en una copia limpia (sin .dealerlab-limpio), con nombres y puertos disponibles. Usa app01:1, appContainer, mysql01, red01, dealerlab_mysql_data, puertos 4001 y 3307. Si hay conflictos, no elimina ni reutiliza recursos. El maestro usará los mismos comandos Compose con el perfil de entrega y el administrador se crea en appContainer; URL http://localhost:4001. No ejecutar --entrega en la instalación actual del desarrollador. Antes de distribuir se integrará esta configuración en el ZIP de código fuente definitivo.

## Implementación y diagnóstico

- La imagen oficial mysql:8.0 ejecuta el shell generado en /docker-entrypoint-initdb.d únicamente al inicializar un volumen vacío. Aplica los 23 scripts en orden y conserva las seis guardas transaccionales del instalador 14.2.1.
- Restringe la cuenta de aplicación a SELECT, INSERT y UPDATE. Verifica colación, las 19 tablas y los contenidos antes de escribir el marcador en el volumen. El healthcheck exige marcador y consulta TCP exitosa como la cuenta de aplicación; Express espera MySQL saludable.
- Si falla la primera carga, no se arranca la aplicación ni se reimportan automáticamente SQL. Conservar los logs y el volumen para diagnosticar. No regenerar credenciales mientras existan los datos.
- El .dockerignore existente ya excluye los archivos de preparación; .gitignore se amplía para excluirlos. No publicar credenciales ni logs que pudieran contener datos privados.
- 15.6 no modifica el despliegue anterior ni requiere ejecutarlo. Validar primero con --ensayo; --entrega requiere recursos libres.

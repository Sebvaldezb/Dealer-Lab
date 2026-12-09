# DIGVE 15.4 — Despliegue manual de DealerLab

Continuar exclusivamente en `DealerLab_V1_Ensayo`, con los parches 14.2.1, 15.2 y 15.3 ya aplicados y la imagen `app01:1` construida. No modificar `mysql01`, `dealerlab-v1-ensayo`, `dealerlab_mysql_data` ni el `.env` de desarrollo.

## PowerShell: ejecutar cada comando por separado

1. Confirmar que `red01`, `appContainer`, `mysql01-ensayo-compose` y `dealerlab_compose_data` no existen y que los puertos 4001 y 3309 no están ocupados. Detener únicamente el contenedor temporal `dealerlab-imagen-prueba` si sigue activo.
2. `node scripts/despliegueManual.cjs preparar --confirmar-ensayo` genera `.env.manual.mysql` y `.env.manual.app`. No compartirlos; están excluidos por `.gitignore` y `.dockerignore`. No se modifica el `.env` original. El archivo de aplicación no contiene la contraseña root.
3. `docker network create --driver bridge red01`
4. `docker volume create dealerlab_compose_data`
5. `docker run -d --name mysql01-ensayo-compose --label com.dealerlab.despliegue=manual-15.4 --network red01 --network-alias mysql01 -p 127.0.0.1:3309:3306 --mount type=volume,source=dealerlab_compose_data,target=/var/lib/mysql --env-file .env.manual.mysql mysql:8.0`
6. `node scripts/despliegueManual.cjs inicializar --confirmar-ensayo` importa los 23 SQL, comprueba la base vacía, confirma las seis transacciones protegidas y valida los conteos. Usa root solo dentro del contenedor. Restringe privilegios al terminar. Registro: `docs/15.4_resultado_local.txt`. Si falla, detener el procedimiento y no volver a ejecutar sobre una base parcial.
7. `docker run -d --name appContainer --label com.dealerlab.despliegue=manual-15.4 --network red01 -p 127.0.0.1:4001:4000 --env-file .env.manual.app app01:1`
8. `docker ps`, `docker network inspect red01`, `docker volume inspect dealerlab_compose_data`, `docker logs appContainer` e `Invoke-RestMethod http://127.0.0.1:4001/api/health`.
9. Crear el administrador de ensayo con el script existente dentro del contenedor. PowerShell (contraseña de al menos 12 caracteres y como máximo 72 bytes):

```powershell
$env:ADMIN_NOMBRE = 'Administrador Docker'
$env:ADMIN_CORREO = 'admin.docker@dealerlab.example'
$clave = Read-Host 'Contraseña del administrador de ensayo' -AsSecureString
try {
    $env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $clave).Password
    docker exec -e ADMIN_NOMBRE -e ADMIN_CORREO -e ADMIN_PASSWORD appContainer node scripts/crearAdmin.js
} finally {
    Remove-Item Env:ADMIN_NOMBRE,Env:ADMIN_CORREO,Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue
    Remove-Variable clave -ErrorAction SilentlyContinue
}
```

10. Abrir http://localhost:4001 y entrar con la nueva cuenta. Registrar un participante de prueba, consultar el catálogo y comprobar la persistencia de sesión. No ejecutar Vite ni Express en Windows para esta prueba.
11. `npm test` (se esperan 149 pruebas). No se necesita reconstruir la imagen para instalar este auxiliar, que corre en Windows.

Mantener los nuevos contenedores y el volumen, incluida su configuración, para la siguiente etapa Compose. No usar `docker compose down -v`, `docker system prune` ni `docker volume rm`. No publicar `docker inspect` de los contenedores sin filtrar: puede contener variables privadas. Los puertos se publican solamente en loopback. Los archivos de entorno son secretos locales, no un mecanismo de secretos de producción.

Pruebas en el entorno de revisión: cuatro pruebas nuevas y ocho relacionadas aprobadas; la ejecución real de Docker/MySQL queda para la validación local.

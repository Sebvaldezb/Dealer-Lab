# DIGVE 15.5 — Docker Compose (migración de ensayo)
No usar en la instalación original. Los pasos requieren que 15.4 haya concluido: ambos contenedores manuales activos, administrador creado, login y entrenamiento comprobados. Cierra la interfaz durante la migración. Conserva .env.manual.mysql y .env.manual.app; nunca compartas sus contenidos.

1. `npm test` (esperadas 153 pruebas).
2. `docker compose --env-file compose.ensayo.env config --quiet` (no imprime secretos).
3. `node scripts/verificarMigracionCompose.cjs --confirmar-ensayo` (verifica destino y genera respaldo SQL fuera del proyecto). Si falla, detenerse.
4. `docker stop appContainer mysql01-ensayo-compose`
5. `docker rm appContainer mysql01-ensayo-compose` (sin -v; no eliminar red ni volumen).
6. `docker compose --env-file compose.ensayo.env up -d --no-build`
7. `docker compose --env-file compose.ensayo.env ps` y `docker compose --env-file compose.ensayo.env logs --tail=30 app`
8. Abrir http://localhost:4001 y comprobar la misma cuenta y datos. `Invoke-RestMethod http://127.0.0.1:4001/api/health`.
9. `docker compose --env-file compose.ensayo.env down` y `docker compose --env-file compose.ensayo.env up -d --no-build`; repetir comprobaciones. No utilizar down -v, volume rm ni prune.

Compose usa la red externa red01 y el volumen externo dealerlab_compose_data ya existentes. MySQL debe tener las tablas de 15.4. El healthcheck consulta juegos usando la cuenta de aplicación. La imagen de app se reutiliza; la definición permite construir con --build cuando se modifique el código. No ejecutar de nuevo los SQL de 15.4. La instalación desde cero para el maestro (creación de recursos e importación automática) queda en 15.6.

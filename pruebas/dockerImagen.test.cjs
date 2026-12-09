'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const docker=fs.readFileSync(path.join(root,'Dockerfile'),'utf8');
const ignore=fs.readFileSync(path.join(root,'.dockerignore'),'utf8');
const lock=require('../package-lock.json');
test('Docker compila React en Linux con dependencias del lockfile y elimina dependencias dev',()=>{
 assert.match(docker,/FROM node:22-bookworm AS build/);
 assert.match(docker,/COPY package\.json package-lock\.json \.\//);
 assert.match(docker,/RUN npm ci --include=dev/);
 assert.match(docker,/RUN npm run build && npm prune --omit=dev/);
 assert.ok(lock.packages['node_modules/@rolldown/binding-linux-x64-gnu']);
 assert.ok(lock.packages['node_modules/@tailwindcss/oxide-linux-x64-gnu']);
});
test('Imagen final conserva modulos de dominio, dist, dependencias y script de administrador',()=>{
 assert.match(docker,/FROM node:22-bookworm-slim AS runtime/);
 for(const dir of ['node_modules','src','dist'])assert.ok(docker.includes(`COPY --from=build /app/${dir} ./${dir}`));
 assert.match(docker,/COPY scripts\/crearAdmin\.js \.\/scripts\/crearAdmin\.js/);
 assert.ok(fs.existsSync(path.join(root,'src/views/components/holdemManos.mjs')));
 assert.ok(fs.existsSync(path.join(root,'src/views/components/holdemBotesLaterales.mjs')));
});
test('Imagen usa puerto de Express, usuario sin privilegios y health check HTTP',()=>{
 assert.match(docker,/USER node\s+EXPOSE 4000/);
 assert.match(docker,/PORT=4000/);
 assert.match(docker,/HEALTHCHECK/);
 assert.match(docker,/127\.0\.0\.1:4000\/api\/health/);
 assert.match(docker,/CMD \["npm", "start"\]/);
 assert.doesNotMatch(docker,/(?:ARG|ENV)\s+(?:DB_PASSWORD|JWT_SECRET|ADMIN_PASSWORD)/);
});
test('Contexto Docker excluye por defecto y solo incluye archivos necesarios',()=>{
 const lines=ignore.split(/\r?\n/).filter(x=>x&&!x.startsWith('#'));
 assert.equal(lines[0],'**');
 assert.deepEqual(lines.filter(x=>x.startsWith('!')),['!Dockerfile','!.dockerignore','!package.json','!package-lock.json','!index.html','!vite.config.mjs','!src/','!src/**','!scripts/','!scripts/crearAdmin.js']);
 for(const pattern of ['**/.env','**/.env.*','**/node_modules','**/*.bak','**/*.key']) assert.ok(lines.indexOf(pattern)>lines.indexOf('!src/**'));
 assert.doesNotMatch(docker,/^COPY\s+\.\s/m);
});

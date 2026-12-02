import { spawnSync } from 'node:child_process';
import { cpSync, renameSync, existsSync, copyFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'dist-xampp');

console.log('[xampp-build] Compilando SPA React optimizada para Apache...');
const res = spawnSync(
  process.execPath,
  [path.join(root, 'node_modules/vite/bin/vite.js'), 'build', '--config', 'vite.xampp.config.mjs'],
  { stdio: 'inherit', cwd: root }
);

if (res.status !== 0) {
  process.exit(res.status ?? 1);
}

// Renombrar entrada HTML a index.html para Apache
const htmlSrc = path.join(outDir, 'index.xampp.html');
const htmlDst = path.join(outDir, 'index.html');
if (existsSync(htmlSrc)) {
  renameSync(htmlSrc, htmlDst);
}

// Copiar backend PHP (PDO MySQL), script SQL, .htaccess y favicon
cpSync(path.join(root, 'xampp/api'), path.join(outDir, 'api'), { recursive: true });
cpSync(path.join(root, 'xampp/database'), path.join(outDir, 'database'), { recursive: true });
copyFileSync(path.join(root, 'xampp/.htaccess'), path.join(outDir, '.htaccess'));
if (existsSync(path.join(root, 'public/favicon.svg'))) {
  copyFileSync(path.join(root, 'public/favicon.svg'), path.join(outDir, 'favicon.svg'));
}

console.log('[xampp-build] Paquete completo listo en ./dist-xampp');
console.log('[xampp-build] Incluye: React SPA + api/reservations.php + database/saqsaykuy_mysql.sql + .htaccess');

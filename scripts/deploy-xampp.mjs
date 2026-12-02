import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist-xampp');
const targetDir = process.env.XAMPP_HTDOCS_TARGET || 'C:\\xampp\\htdocs\\saqsaykuy';
const mysqlBin = process.env.XAMPP_MYSQL_BIN || 'C:\\xampp\\mysql\\bin\\mysql.exe';
const sqlFile = path.join(root, 'xampp/database/saqsaykuy_mysql.sql');

// 1. Asegurar que dist-xampp esté compilado
if (!existsSync(path.join(distDir, 'index.html'))) {
  const build = spawnSync(process.execPath, [path.join(root, 'scripts/build-xampp.mjs')], {
    stdio: 'inherit',
    cwd: root
  });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

// 2. Copiar a C:\xampp\htdocs\saqsaykuy
console.log(`[xampp-deploy] Desplegando sitio en ${targetDir}...`);
rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });
cpSync(distDir, targetDir, { recursive: true });
console.log('[xampp-deploy] Archivos copiados a Apache htdocs correctamente.');

// 3. Intentar importar esquema SQL a MySQL (XAMPP)
if (existsSync(mysqlBin) && existsSync(sqlFile)) {
  console.log('[xampp-deploy] Importando base de datos saqsaykuy_db en MySQL...');
  const sqlContent = readFileSync(sqlFile, 'utf8');
  const imp = spawnSync(mysqlBin, ['-u', 'root', '--default-character-set=utf8mb4'], {
    input: sqlContent,
    encoding: 'utf8'
  });
  if (imp.status === 0) {
    console.log('[xampp-deploy] Base de datos saqsaykuy_db importada con éxito en MySQL.');
  } else {
    console.warn('[xampp-deploy] No se pudo conectar a MySQL todavía (inicia MySQL en el Panel de XAMPP y vuelve a ejecutar o importa xampp/database/saqsaykuy_mysql.sql en phpMyAdmin).');
    if (imp.stderr) console.warn(imp.stderr.trim());
  }
}

console.log('\n[xampp-deploy] Listo para abrir en Apache:');
console.log('  - Sitio Web:   http://localhost/saqsaykuy/');
console.log('  - API Health:  http://localhost/saqsaykuy/api/health.php');
console.log('  - phpMyAdmin:  http://localhost/phpmyadmin/');

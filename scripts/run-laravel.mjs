import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const phpCandidates = [
  process.env.PHP_BIN,
  'C:\\xampp\\php\\php.exe',
  'php'
].filter(Boolean);

const phpBin = phpCandidates.find((bin) => bin === 'php' || fs.existsSync(bin)) || 'php';
const laravelDir = path.resolve(process.cwd(), 'laravel');
const action = process.argv[2] || 'test';

const commands = {
  serve: ['artisan', 'serve', '--host=127.0.0.1', '--port=8000'],
  migrate: ['artisan', 'migrate', '--seed'],
  test: ['artisan', 'test']
};

const args = commands[action];
if (!args) {
  console.error(`Acción no reconocida: ${action}. Usa: serve | migrate | test`);
  process.exit(1);
}

console.log(`[laravel] Ejecutando: ${phpBin} ${args.join(' ')}`);
const result = spawnSync(phpBin, args, {
  cwd: laravelDir,
  stdio: 'inherit'
});

process.exit(result.status ?? 1);

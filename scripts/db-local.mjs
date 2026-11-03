import {mkdirSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
mkdirSync('.sites-runtime',{recursive:true});
const config=path.resolve('.sites-runtime/local-db.json');
writeFileSync(config,JSON.stringify({name:'mesa-clara-local',compatibility_date:'2026-05-15',d1_databases:[{binding:'DB',database_name:'site-creator-d1',database_id:'00000000-0000-4000-8000-000000000000',migrations_dir:path.resolve('drizzle')}]},null,2));
const state=process.argv[2]||'.wrangler/state';
const result=spawnSync(process.execPath,['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js','d1','migrations','apply','DB','--local','--config',config,'--persist-to',state],{stdio:['ignore','inherit','inherit']});
process.exit(result.status??1);

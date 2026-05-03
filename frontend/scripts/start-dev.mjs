import { spawn } from 'node:child_process';
import { openSync } from 'node:fs';
import { join } from 'node:path';

const cwd = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const out = openSync(join(cwd, 'vite.out.log'), 'a');
const err = openSync(join(cwd, 'vite.err.log'), 'a');
const viteBin = join(cwd, 'node_modules', 'vite', 'bin', 'vite.js');

const child = spawn(process.execPath, [viteBin, '--host', '0.0.0.0', '--port', '5173'], {
  cwd,
  detached: true,
  stdio: ['ignore', out, err],
  env: {
    SystemRoot: process.env.SystemRoot,
    TEMP: process.env.TEMP,
    TMP: process.env.TMP,
    PATH: 'C:\\Program Files\\nodejs;C:\\Windows\\System32;C:\\Windows',
  },
});

child.unref();
console.log(child.pid);

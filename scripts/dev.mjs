import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const children = [];
let stopping = false;

function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) child.kill('SIGTERM');
}

function start(command, args, directory) {
  const child = spawn(command, args, {
    cwd: fileURLToPath(new URL(directory, root)),
    stdio: 'inherit',
  });
  children.push(child);
  child.on('error', (error) => {
    console.error(`Could not start ${command}: ${error.message}`);
    stop(1);
  });
  child.on('exit', (code, signal) => {
    if (!stopping) {
      console.error(`${command} stopped (${signal ?? code}). Stopping both servers.`);
      stop(code || 1);
    }
  });
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

start('uv', ['run', '--locked', 'uvicorn', 'app.main:app', '--reload', '--host', '127.0.0.1', '--port', '8000'], 'backend/');
start(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5178', '--strictPort'], 'frontend/');

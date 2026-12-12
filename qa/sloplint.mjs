import path from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { mkdtemp, readdir, writeFile } from 'node:fs/promises';
import { pages, root, serve, executablePath } from './server.mjs';

const tool = path.join(homedir(), '.agents/skills/hallmark/scripts/sloplint.mjs');
import {resolveDependency} from './dependencies.mjs';
const deps = resolveDependency('puppeteer-core');
const environment = {...process.env, HALLMARK_PUPPETEER:deps, PUPPETEER_EXECUTABLE_PATH:executablePath};
const {origin, server} = await serve();
const sources = (await readdir(root)).filter(name => /\.(css|js)$/.test(name)).sort();
const files = pages.filter(Boolean);
const counts = new Map([...pages, '404.html'].map(page => [page, {FAIL:0, WARN:0, WAIVED:0, REFLEX:0}]));
let log = '';

async function run(args, cwd = root) {
  const child = spawn(process.execPath, [tool, ...args], {cwd, env:environment});
  let output = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', data => {output += data.toString();});
  const code = await new Promise((resolve,reject) => {child.on('close', resolve);child.on('error', reject);});
  process.stdout.write(output);
  log += output;
  if (code || /^\s+(?:FAIL|WARN|REFLEX|WAIVED)\s/m.test(output)) process.exitCode = code || 1;
  let current;
  for (const line of output.split('\n')) {
    if (!line.startsWith(' ')) {
      current = line.startsWith(origin + '/') ? line.slice(origin.length + 1) : line;
      continue;
    }
    const finding = line.match(/^\s+(FAIL|WARN|WAIVED|REFLEX)\s/);
    if (finding && counts.has(current)) counts.get(current)[finding[1]]++;
  }
  return output;
}
try {
  await run([...sources, ...files, '--genre', 'editorial']);
  await run([...sources, '404.html', '--genre', 'editorial']);
  // Hallmark saves URL captures under its working directory.
  const captures = await mkdtemp(path.join(tmpdir(), 'anjwan-landscaping-lint-'));
  const render = await run([...sources.map(file => path.join(root, file)), '--genre', 'editorial', '--render', ...pages.flatMap(page => ['--url', origin + '/' + page])], captures);
  if (!render.includes('render tier:') || render.includes('render tier not run')) process.exitCode = 1;
  await writeFile(path.join(root, 'sloplint.log'), log);
  const table = ['| URL | FAIL | WARN | WAIVED | REFLEX |', '|---|---:|---:|---:|---:|'];
  for (const [page, row] of counts) table.push('| /' + page + ' | ' + Object.values(row).join(' | ') + ' |');
  await writeFile(path.join(root, 'sloplint-summary.md'), '# Hallmark sweep\n\n' + table.join('\n') + '\n\n' + render.trim().split('\n').at(-1) + '\n');
} finally {
  server.close();
}

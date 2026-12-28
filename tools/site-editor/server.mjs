#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn, execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const DATA_DIR = path.join(REPO_ROOT, 'src', 'data');
const PUBLIC_DIR = path.join(REPO_ROOT, 'public');
const BACKUP_DIR = path.join(REPO_ROOT, '.studio-backups');
const UI_HTML = path.join(__dirname, 'index.html');

const DATA_FILES = {
  copybook: path.join(DATA_DIR, 'copybook.json'),
  about: path.join(DATA_DIR, 'about.json'),
  travel: path.join(DATA_DIR, 'travel.json'),
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
};

fs.mkdirSync(BACKUP_DIR, { recursive: true });

let port = Number(process.env.STUDIO_PORT || 4328);
const ASTRO_PORT = Number(process.env.ASTRO_PORT || 4321);
let astroProc = null;

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJsonAtomic(filePath, data) {
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, filePath);
}

function listBackups() {
  if (!fs.existsSync(BACKUP_DIR)) return [];
  return fs
    .readdirSync(BACKUP_DIR)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .reverse()
    .slice(0, 30)
    .map((name) => {
      const full = path.join(BACKUP_DIR, name);
      const st = fs.statSync(full);
      let note = '';
      try {
        const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
        note = parsed.note || '';
      } catch {}
      return {
        id: name,
        note,
        time: st.mtime.toISOString(),
        size: st.size,
      };
    });
}

function createBackup(note = '保存前自动备份') {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const id = `${stamp}-${Math.random().toString(36).slice(2, 6)}.json`;
  const snapshot = {
    createdAt: now.toISOString(),
    note,
    copybook: readJson(DATA_FILES.copybook),
    about: readJson(DATA_FILES.about),
    travel: readJson(DATA_FILES.travel),
  };
  writeJsonAtomic(path.join(BACKUP_DIR, id), snapshot);
  // Keep latest 50 snapshots
  const all = fs.readdirSync(BACKUP_DIR).filter((n) => n.endsWith('.json')).sort().reverse();
  for (const old of all.slice(50)) {
    try { fs.unlinkSync(path.join(BACKUP_DIR, old)); } catch {}
  }
  return id;
}

function isPortOpen(targetPort) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: '127.0.0.1', port: targetPort });
    socket.setTimeout(350);
    socket.on('connect', () => { socket.destroy(); resolve(true); });
    socket.on('timeout', () => { socket.destroy(); resolve(false); });
    socket.on('error', () => { socket.destroy(); resolve(false); });
  });
}

async function ensureAstroDev() {
  if (await isPortOpen(ASTRO_PORT)) {
    return { running: true, url: `http://127.0.0.1:${ASTRO_PORT}/` };
  }
  if (!astroProc || astroProc.killed) {
    astroProc = spawn('npx', ['astro', 'dev', '--host', '127.0.0.1', '--port', String(ASTRO_PORT)], {
      cwd: REPO_ROOT,
      stdio: 'ignore',
      detached: false,
    });
    astroProc.on('exit', () => { astroProc = null; });
  }
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 250));
    if (await isPortOpen(ASTRO_PORT)) {
      return { running: true, url: `http://127.0.0.1:${ASTRO_PORT}/` };
    }
  }
  return { running: false, url: `http://127.0.0.1:${ASTRO_PORT}/` };
}

function runCmd(cmd, args, cwd = REPO_ROOT) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { cwd, maxBuffer: 10 * 1024 * 1024, env: { ...process.env, PATH: `${process.env.HOME}/.local/bin:/opt/homebrew/bin:/usr/local/bin:${process.env.PATH}` } }, (err, stdout, stderr) => {
      if (err) {
        reject(new Error((stderr || stdout || err.message).trim()));
      } else {
        resolve((stdout + '\n' + stderr).trim());
      }
    });
  });
}

function readBody(req, limitBytes = 12 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > limitBytes) {
        reject(new Error('请求体过大'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res, status, obj) {
  const payload = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

const server = http.createServer(async (req, res) => {
  try {
    const host = req.headers.host || '';
    if (!host.startsWith('127.0.0.1:') && !host.startsWith('localhost:')) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('仅限本机访问');
      return;
    }

    const url = new URL(req.url || '/', `http://${host}`);
    const pathname = decodeURIComponent(url.pathname);

    if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
      const html = fs.readFileSync(UI_HTML, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(html);
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/assets/')) {
      const rel = pathname.replace(/^\/+/, '');
      const full = path.resolve(PUBLIC_DIR, rel);
      if (!full.startsWith(path.resolve(PUBLIC_DIR) + path.sep) || !fs.existsSync(full)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=300',
      });
      fs.createReadStream(full).pipe(res);
      return;
    }

    if (req.method === 'GET' && pathname === '/api/data') {
      const astroRunning = await isPortOpen(ASTRO_PORT);
      return sendJson(res, 200, {
        copybook: readJson(DATA_FILES.copybook),
        about: readJson(DATA_FILES.about),
        travel: readJson(DATA_FILES.travel),
        backups: listBackups(),
        astroRunning,
        astroUrl: `http://127.0.0.1:${ASTRO_PORT}/`,
        repoRoot: REPO_ROOT,
      });
    }

    if (req.method === 'POST' && pathname === '/api/save') {
      const raw = await readBody(req);
      const body = JSON.parse(raw);
      const saved = [];
      const backupId = createBackup(body.note || '编辑器保存前自动备份');

      if (body.copybook && typeof body.copybook === 'object') {
        const current = readJson(DATA_FILES.copybook);
        const merged = { ...current, ...body.copybook };
        writeJsonAtomic(DATA_FILES.copybook, merged);
        saved.push('src/data/copybook.json');
      }
      if (body.about && typeof body.about === 'object') {
        writeJsonAtomic(DATA_FILES.about, body.about);
        saved.push('src/data/about.json');
      }
      if (body.travel && typeof body.travel === 'object' && Array.isArray(body.travel.postcards)) {
        writeJsonAtomic(DATA_FILES.travel, body.travel);
        saved.push('src/data/travel.json');
      }

      return sendJson(res, 200, {
        ok: true,
        saved,
        backupId,
        backups: listBackups(),
      });
    }

    if (req.method === 'POST' && pathname === '/api/restore') {
      const body = JSON.parse(await readBody(req));
      const id = String(body.id || '');
      if (!/^[a-zA-Z0-9._-]+\.json$/.test(id)) {
        return sendJson(res, 400, { ok: false, error: '无效的备份文件名' });
      }
      const target = path.join(BACKUP_DIR, id);
      if (!fs.existsSync(target)) {
        return sendJson(res, 404, { ok: false, error: '找不到该备份' });
      }
      createBackup(`恢复 ${id} 前自动保存`);
      const snap = readJson(target);
      if (snap.copybook) writeJsonAtomic(DATA_FILES.copybook, snap.copybook);
      if (snap.about) writeJsonAtomic(DATA_FILES.about, snap.about);
      if (snap.travel) writeJsonAtomic(DATA_FILES.travel, snap.travel);
      return sendJson(res, 200, {
        ok: true,
        copybook: readJson(DATA_FILES.copybook),
        about: readJson(DATA_FILES.about),
        travel: readJson(DATA_FILES.travel),
        backups: listBackups(),
      });
    }

    if (req.method === 'POST' && pathname === '/api/preview/start') {
      const info = await ensureAstroDev();
      return sendJson(res, 200, { ok: true, ...info });
    }

    if (req.method === 'POST' && pathname === '/api/deploy') {
      const body = JSON.parse((await readBody(req)) || '{}');
      const commitMsg = String(body.message || 'content: update site copy via local editor').slice(0, 140);
      const logs = [];

      // 1. Build Astro first to guarantee zero syntax/build errors
      const buildOut = await runCmd('npm', ['run', 'build']);
      logs.push('[astro build]\n' + buildOut.split('\n').slice(-6).join('\n'));

      // 2. Commit src/data changes on astro branch if dirty
      const status = await runCmd('git', ['status', '--porcelain', 'src/data']);
      if (status.trim()) {
        await runCmd('git', ['add', 'src/data']);
        const commitOut = await runCmd('git', ['commit', '-m', commitMsg]);
        logs.push('[git commit astro]\n' + commitOut);
        const pushAstro = await runCmd('git', ['push', 'origin', 'astro']);
        logs.push('[git push astro]\n' + (pushAstro || 'ok'));
      }

      // 3. Publish dist/ to main
      const deployOut = await runCmd('bash', ['scripts/publish-main.sh']);
      logs.push('[publish main]\n' + (deployOut || 'deployed'));

      return sendJson(res, 200, {
        ok: true,
        logs: logs.join('\n\n'),
      });
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  } catch (err) {
    sendJson(res, 500, { ok: false, error: err?.message || String(err) });
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' && port < 4399) {
    port += 1;
    server.listen(port, '127.0.0.1');
  } else {
    throw err;
  }
});

server.on('listening', () => {
  const url = `http://127.0.0.1:${port}/`;
  console.log(`\n✨ liangjing.me 内容编辑器已启动：${url}`);
  console.log(`   数据目录：${DATA_DIR}`);
  console.log(`   自动备份：${BACKUP_DIR}`);
  console.log('   按 Control + C 结束服务。\n');
  if (process.argv.includes('--open')) {
    spawn('/usr/bin/open', [url], { stdio: 'ignore' });
  }
});

process.on('SIGINT', () => {
  if (astroProc && !astroProc.killed) astroProc.kill();
  process.exit(0);
});
process.on('SIGTERM', () => {
  if (astroProc && !astroProc.killed) astroProc.kill();
  process.exit(0);
});

server.listen(port, '127.0.0.1');

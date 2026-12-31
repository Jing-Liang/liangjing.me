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
const WRITING_DIR = path.join(REPO_ROOT, 'src', 'content', 'writing');
const PUBLIC_DIR = path.join(REPO_ROOT, 'public');
const ARCADE_DIR = path.join(REPO_ROOT, 'tools', 'arcade-preview');
const BACKUP_DIR = path.join(REPO_ROOT, '.studio-backups');
const UI_HTML = path.join(__dirname, 'index.html');

const DATA_FILES = {
  copybook: path.join(DATA_DIR, 'copybook.json'),
  about: path.join(DATA_DIR, 'about.json'),
  travel: path.join(DATA_DIR, 'travel.json'),
  projects: path.join(DATA_DIR, 'projects.json'),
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

const EXEC_ENV = {
  ...process.env,
  PATH: `${process.env.HOME}/.local/bin:/opt/homebrew/bin:/usr/local/bin:${process.env.PATH || ''}`,
};

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJsonAtomic(filePath, data) {
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, filePath);
}

function writeTextAtomic(filePath, text) {
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, text, 'utf8');
  fs.renameSync(tmp, filePath);
}

function unquoteYaml(val) {
  const s = val.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    try {
      if (s.startsWith('"')) return JSON.parse(s);
      return s.slice(1, -1).replace(/''/g, "'");
    } catch {
      return s.slice(1, -1);
    }
  }
  return s;
}

function parseWritingFile(slug, raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const meta = {
    title: slug,
    titleEn: '',
    summary: '',
    summaryEn: '',
    date: new Date().toISOString().slice(0, 7),
    kind: 'essay',
    pinned: false,
    draft: false,
  };
  let body = raw;
  if (m) {
    body = m[2].replace(/^\r?\n+/, '');
    for (const line of m[1].split(/\r?\n/)) {
      const idx = line.indexOf(':');
      if (idx === -1) continue;
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim();
      if (k === 'pinned' || k === 'draft') meta[k] = v === 'true';
      else if (k === 'kind') meta[k] = ['essay', 'note', 'archive'].includes(unquoteYaml(v)) ? unquoteYaml(v) : 'essay';
      else if (k in meta) meta[k] = unquoteYaml(v);
    }
  }
  const rawBody = body.replace(/\r\n/g, '\n');
  const split = rawBody.split(/\n<!--\s*en\s*-->\n/i);
  const bodyZh = (split[0] || '').trim();
  const bodyEn = (split[1] || '').trim();
  return { slug, ...meta, body: bodyZh, bodyEn };
}

function serializeWriting(doc) {
  const q = (s) => JSON.stringify(String(s ?? ''));
  const lines = [
    '---',
    `title: ${q(doc.title || '')}`,
  ];
  if (doc.titleEn && doc.titleEn.trim()) lines.push(`titleEn: ${q(doc.titleEn.trim())}`);
  lines.push(`summary: ${q(doc.summary || '')}`);
  if (doc.summaryEn && doc.summaryEn.trim()) lines.push(`summaryEn: ${q(doc.summaryEn.trim())}`);
  lines.push(`date: ${q(doc.date || new Date().toISOString().slice(0, 7))}`);
  lines.push(`kind: ${['essay', 'note', 'archive'].includes(doc.kind) ? doc.kind : 'essay'}`);
  if (doc.pinned) lines.push('pinned: true');
  lines.push(`draft: ${doc.draft ? 'true' : 'false'}`);
  lines.push('---', '', String(doc.body || '').replace(/\r\n/g, '\n').trim());
  if (doc.bodyEn && doc.bodyEn.trim()) {
    lines.push('', '<!-- en -->', '', String(doc.bodyEn).replace(/\r\n/g, '\n').trim());
  }
  lines.push('');
  return lines.join('\n');
}

function listWritings() {
  if (!fs.existsSync(WRITING_DIR)) return [];
  return fs
    .readdirSync(WRITING_DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => {
      const slug = f.replace(/\.md$/, '');
      const raw = fs.readFileSync(path.join(WRITING_DIR, f), 'utf8');
      return parseWritingFile(slug, raw);
    })
    .sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
}

function readRawWritingsMap() {
  const out = {};
  if (!fs.existsSync(WRITING_DIR)) return out;
  for (const f of fs.readdirSync(WRITING_DIR)) {
    if (f.endsWith('.md') && !f.startsWith('_')) {
      out[f] = fs.readFileSync(path.join(WRITING_DIR, f), 'utf8');
    }
  }
  return out;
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
    writings: readRawWritingsMap(),
  };
  writeJsonAtomic(path.join(BACKUP_DIR, id), snapshot);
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
      env: EXEC_ENV,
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

function runCmd(cmd, args, cwd = REPO_ROOT, timeout = 120000) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { cwd, maxBuffer: 10 * 1024 * 1024, timeout, env: EXEC_ENV }, (err, stdout, stderr) => {
      if (err) {
        reject(new Error((stderr || stdout || err.message).trim()));
      } else {
        resolve((stdout || '').trim());
      }
    });
  });
}

function extractJsonObject(raw) {
  const cleaned = raw
    .replace(/Finishing session…/g, '')
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {}
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start !== -1 && end > start) {
    return JSON.parse(cleaned.slice(start, end + 1));
  }
  throw new Error('模型返回结果不是有效 JSON：' + cleaned.slice(0, 200));
}

function buildTranslationPrompt(items) {
  const payload = items.map((it) => ({
    id: it.id,
    context: it.context || '',
    zh: it.zh,
  }));
  return [
    'You are translating Chinese personal-website copy for Jing Liang (liangjing.me) into natural, idiomatic English.',
    'Style guide:',
    '- Warm, candid, understated first-person editorial voice (like a thoughtful independent magazine essay, NEVER stiff marketing copy or literal translationese).',
    '- Keep short labels/buttons crisp and punchy.',
    '- Preserve intentional line breaks (\\n) where present.',
    '- Use accurate domain/personal terms: 3GPP, 5G/6G, vivo, UESTC (University of Electronic Science and Technology of China), King\'s College London, Pocket 4, OBS, INFP, ENFJ, FIFA Online, Douban.',
    '- Return ONLY a valid JSON object mapping each input "id" to its English translation string. No markdown fences, no commentary.',
    '',
    'Input JSON:',
    JSON.stringify(payload, null, 2),
  ].join('\n');
}

async function translateWithEngine(engine, prompt) {
  const homeBin = path.join(process.env.HOME || '', '.local', 'bin');
  if (engine === 'agy') {
    const bin = fs.existsSync(path.join(homeBin, 'agy')) ? path.join(homeBin, 'agy') : 'agy';
    return await runCmd(bin, ['--effort', 'low', '--disable-slash-commands', `-p=${prompt}`], REPO_ROOT, 90000);
  }
  if (engine === 'grok') {
    const bin = fs.existsSync(path.join(homeBin, 'grok')) ? path.join(homeBin, 'grok') : 'grok';
    return await runCmd(bin, ['-p', '--disable-web-search', prompt], REPO_ROOT, 90000);
  }
  if (engine === 'codex') {
    const bin = fs.existsSync(path.join(homeBin, 'codex')) ? path.join(homeBin, 'codex') : 'codex';
    return await runCmd(bin, ['exec', '--skip-git-repo-check', prompt], REPO_ROOT, 90000);
  }
  throw new Error('Unknown translation engine: ' + engine);
}

async function translateBatch(items, preferred = 'auto') {
  if (!Array.isArray(items) || items.length === 0) {
    return { engine: 'none', translations: {} };
  }
  const prompt = buildTranslationPrompt(items);
  const order = preferred === 'auto' ? ['agy', 'grok', 'codex'] : [preferred, 'agy', 'grok', 'codex'].filter((v, i, a) => a.indexOf(v) === i);
  const errors = [];

  for (const engine of order) {
    try {
      const raw = await translateWithEngine(engine, prompt);
      const parsed = extractJsonObject(raw);
      const translations = {};
      for (const it of items) {
        if (typeof parsed[it.id] === 'string' && parsed[it.id].trim()) {
          translations[it.id] = parsed[it.id].trim();
        }
      }
      if (Object.keys(translations).length > 0) {
        return { engine, translations };
      }
      errors.push(`${engine}: empty translation map`);
    } catch (e) {
      errors.push(`${engine}: ${e.message.slice(0, 160)}`);
    }
  }
  throw new Error('所有本地 AI 翻译引擎均失败：\n' + errors.join('\n'));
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

const ARCADE_QUESTIONS_FILE = path.join(ARCADE_DIR, 'arcade-questions.js');
const ARCADE_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);
const ARCADE_AUDIENCES = new Set(['casual', 'close']);

function parseArcadeQuestionsFile(raw) {
  const start = raw.indexOf('[');
  const end = raw.lastIndexOf('];');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('题库文件格式无法解析');
  }
  const bank = JSON.parse(raw.slice(start, end + 1));
  if (!Array.isArray(bank) || bank.length === 0) {
    throw new Error('题库数组为空');
  }
  return bank;
}

function countArcadeQuestions(bank) {
  const counts = { easy: 0, medium: 0, hard: 0, casual: 0, close: 0, total: bank.length };
  for (const q of bank) {
    if (Object.prototype.hasOwnProperty.call(counts, q.difficulty)) counts[q.difficulty] += 1;
    if (Object.prototype.hasOwnProperty.call(counts, q.audience)) counts[q.audience] += 1;
  }
  return counts;
}

function audienceFromDifficulty(difficulty) {
  return difficulty === 'easy' ? 'casual' : 'close';
}

function replaceArcadeQuestionMeta(raw, id, difficulty, audience) {
  const needle = `"id": ${id},`;
  const found = raw.indexOf(needle);
  if (found === -1) {
    throw new Error(`找不到题目 id=${id}`);
  }
  const nextId = raw.indexOf('\n    "id": ', found + needle.length);
  const blockEnd = nextId === -1 ? raw.length : nextId;
  let block = raw.slice(found, blockEnd);
  if (!/"difficulty":\s*"(easy|medium|hard)"/.test(block) || !/"audience":\s*"(casual|close)"/.test(block)) {
    throw new Error(`题目 id=${id} 缺少 difficulty/audience 字段`);
  }
  block = block.replace(/"difficulty":\s*"(easy|medium|hard)"/, `"difficulty": "${difficulty}"`);
  block = block.replace(/"audience":\s*"(casual|close)"/, `"audience": "${audience}"`);
  return raw.slice(0, found) + block + raw.slice(blockEnd);
}

function updateArcadeHeaderCounts(raw, counts) {
  const withDiff = raw.replace(
    /\* 分级：easy=\d+ · medium=\d+ · hard=\d+/,
    `* 分级：easy=${counts.easy} · medium=${counts.medium} · hard=${counts.hard}`,
  );
  const withAudience = withDiff.replace(
    /\* 熟人度：casual=\d+ · close=\d+/,
    `* 熟人度：casual=${counts.casual} · close=${counts.close}`,
  );
  if (withAudience === raw && (!/\* 分级：easy=\d+/.test(raw) || !/\* 熟人度：casual=\d+/.test(raw))) {
    throw new Error('题库文件头统计注释缺失，已中止写入');
  }
  return withAudience;
}

function applyArcadeQuestionUpdates(updates) {
  if (!Array.isArray(updates)) {
    const err = new Error('updates 必须是数组');
    err.status = 400;
    throw err;
  }
  const raw = fs.readFileSync(ARCADE_QUESTIONS_FILE, 'utf8');
  const bank = parseArcadeQuestionsFile(raw);
  const byId = new Map(bank.map((q) => [Number(q.id), q]));
  const normalized = [];

  for (const item of updates) {
    const id = Number(item?.id);
    const difficulty = String(item?.difficulty || '');
    if (!Number.isInteger(id) || !byId.has(id)) {
      const err = new Error(`无效题目 id：${item?.id}`);
      err.status = 400;
      throw err;
    }
    if (!ARCADE_DIFFICULTIES.has(difficulty)) {
      const err = new Error(`题目 ${id} 的 difficulty 只允许 easy|medium|hard`);
      err.status = 400;
      throw err;
    }
    const audience = audienceFromDifficulty(difficulty);
    if (!ARCADE_AUDIENCES.has(audience)) {
      const err = new Error(`题目 ${id} 的 audience 只允许 casual|close`);
      err.status = 400;
      throw err;
    }
    normalized.push({ id, difficulty, audience });
  }

  let nextRaw = raw;
  for (const item of normalized) {
    const current = byId.get(item.id);
    current.difficulty = item.difficulty;
    current.audience = item.audience;
    nextRaw = replaceArcadeQuestionMeta(nextRaw, item.id, item.difficulty, item.audience);
  }

  const counts = countArcadeQuestions(bank);
  nextRaw = updateArcadeHeaderCounts(nextRaw, counts);

  const verified = parseArcadeQuestionsFile(nextRaw);
  const verifiedCounts = countArcadeQuestions(verified);
  if (
    verified.length !== bank.length
    || verifiedCounts.easy !== counts.easy
    || verifiedCounts.medium !== counts.medium
    || verifiedCounts.hard !== counts.hard
    || verifiedCounts.casual !== counts.casual
    || verifiedCounts.close !== counts.close
  ) {
    throw new Error('写回校验失败，已中止覆盖题库文件');
  }

  if (nextRaw !== raw) {
    writeTextAtomic(ARCADE_QUESTIONS_FILE, nextRaw);
  }
  return counts;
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

    if (req.method === 'GET' && (pathname === '/about-preview' || pathname === '/about-preview/')) {
      const full = path.join(ARCADE_DIR, 'about-flip-preview.html');
      if (!fs.existsSync(full)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(full).pipe(res);
      return;
    }

    if (req.method === 'GET' && (pathname === '/arcade' || pathname.startsWith('/arcade/'))) {
      const sub = pathname === '/arcade' || pathname === '/arcade/' ? 'index.html' : pathname.replace(/^\/arcade\//, '');
      const full = path.resolve(ARCADE_DIR, sub);
      if (!full.startsWith(path.resolve(ARCADE_DIR) + path.sep) || !fs.existsSync(full)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(full).pipe(res);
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
      const projectsRaw = readJson(DATA_FILES.projects);
      const projectOptions = (projectsRaw.items || []).map((it) => ({
        id: it.id,
        category: it.category,
        titleZh: it.titleZh,
      }));
      return sendJson(res, 200, {
        copybook: readJson(DATA_FILES.copybook),
        about: readJson(DATA_FILES.about),
        travel: readJson(DATA_FILES.travel),
        writings: listWritings(),
        projectOptions,
        backups: listBackups(),
        astroRunning,
        astroUrl: `http://127.0.0.1:${ASTRO_PORT}/`,
        repoRoot: REPO_ROOT,
      });
    }

    if (req.method === 'POST' && pathname === '/api/translate') {
      const body = JSON.parse(await readBody(req));
      const items = (body.items || []).filter((it) => it && it.id && typeof it.zh === 'string' && it.zh.trim());
      if (items.length === 0) {
        return sendJson(res, 200, { ok: true, engine: 'none', translations: {} });
      }
      const result = await translateBatch(items, body.engine || 'auto');
      return sendJson(res, 200, { ok: true, ...result });
    }

    if (req.method === 'POST' && pathname === '/api/save') {
      const raw = await readBody(req);
      const body = JSON.parse(raw);
      const saved = [];
      let backupId = null;

      const writeIfChanged = (key, incoming) => {
        if (!incoming || typeof incoming !== 'object') return;
        const current = readJson(DATA_FILES[key]);
        const nextObj = key === 'copybook' ? { ...current, ...incoming } : incoming;
        if (JSON.stringify(current) === JSON.stringify(nextObj)) return;
        if (!backupId) backupId = createBackup(body.note || '编辑器保存前自动备份');
        writeJsonAtomic(DATA_FILES[key], nextObj);
        saved.push(`src/data/${key}.json`);
      };

      writeIfChanged('copybook', body.copybook);
      writeIfChanged('about', body.about);
      if (body.travel && Array.isArray(body.travel.postcards)) {
        writeIfChanged('travel', body.travel);
      }

      if (Array.isArray(body.writings)) {
        fs.mkdirSync(WRITING_DIR, { recursive: true });
        for (const doc of body.writings) {
          const slug = String(doc?.slug || '').trim().toLowerCase();
          if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(slug)) {
            throw new Error(`文章链接名 (slug) 只能包含小写字母、数字和短横线：${slug}`);
          }
          const fp = path.join(WRITING_DIR, `${slug}.md`);
          const nextContent = serializeWriting(doc);
          const prevContent = fs.existsSync(fp) ? fs.readFileSync(fp, 'utf8') : null;
          if (prevContent !== nextContent) {
            if (!backupId) backupId = createBackup(body.note || '编辑器保存前自动备份');
            writeTextAtomic(fp, nextContent);
            saved.push(`src/content/writing/${slug}.md`);
          }
        }
      }

      return sendJson(res, 200, {
        ok: true,
        saved,
        backupId,
        writings: listWritings(),
        backups: listBackups(),
      });
    }

    if (req.method === 'POST' && pathname === '/api/writing/delete') {
      const body = JSON.parse(await readBody(req));
      const slug = String(body.slug || '').trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(slug)) {
        return sendJson(res, 400, { ok: false, error: '无效的文章 slug' });
      }
      const fp = path.join(WRITING_DIR, `${slug}.md`);
      if (!fs.existsSync(fp)) {
        return sendJson(res, 404, { ok: false, error: '文章不存在' });
      }
      createBackup(`删除文章 ${slug}.md 前自动备份`);
      fs.unlinkSync(fp);
      return sendJson(res, 200, {
        ok: true,
        writings: listWritings(),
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
      if (snap.writings && typeof snap.writings === 'object') {
        fs.mkdirSync(WRITING_DIR, { recursive: true });
        for (const f of fs.readdirSync(WRITING_DIR)) {
          if (f.endsWith('.md') && !f.startsWith('_') && !(f in snap.writings)) {
            fs.unlinkSync(path.join(WRITING_DIR, f));
          }
        }
        for (const [f, content] of Object.entries(snap.writings)) {
          if (/^[a-z0-9][a-z0-9-]{0,79}\.md$/.test(f)) {
            writeTextAtomic(path.join(WRITING_DIR, f), content);
          }
        }
      }
      return sendJson(res, 200, {
        ok: true,
        copybook: readJson(DATA_FILES.copybook),
        about: readJson(DATA_FILES.about),
        travel: readJson(DATA_FILES.travel),
        writings: listWritings(),
        backups: listBackups(),
      });
    }

    if (req.method === 'POST' && pathname === '/api/arcade-questions') {
      const listenPort = Number(req.socket?.localPort || port);
      if (listenPort !== 4328) {
        return sendJson(res, 403, { ok: false, error: '仅限本机 127.0.0.1:4328 写入题库' });
      }
      let body;
      try {
        body = JSON.parse(await readBody(req, 1024 * 1024));
      } catch {
        return sendJson(res, 400, { ok: false, error: '请求体不是有效 JSON' });
      }
      try {
        const counts = applyArcadeQuestionUpdates(body?.updates);
        return sendJson(res, 200, { ok: true, counts });
      } catch (err) {
        return sendJson(res, err.status || 500, { ok: false, error: err?.message || String(err) });
      }
    }

    if (req.method === 'POST' && pathname === '/api/preview/start') {
      const info = await ensureAstroDev();
      return sendJson(res, 200, { ok: true, ...info });
    }

    if (req.method === 'POST' && pathname === '/api/deploy') {
      const body = JSON.parse((await readBody(req)) || '{}');
      const commitMsg = String(body.message || 'content: update site copy via local editor').slice(0, 140);
      const logs = [];

      const buildOut = await runCmd('npm', ['run', 'build']);
      logs.push('[astro build]\n' + buildOut.split('\n').slice(-6).join('\n'));

      const status = await runCmd('git', ['status', '--porcelain', 'src/data', 'src/content/writing']);
      if (status.trim()) {
        await runCmd('git', ['add', 'src/data', 'src/content/writing']);
        const commitOut = await runCmd('git', ['commit', '-m', commitMsg]);
        logs.push('[git commit astro]\n' + commitOut);
        const pushAstro = await runCmd('git', ['push', 'origin', 'astro']);
        logs.push('[git push astro]\n' + (pushAstro || 'ok'));
      }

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
  console.log('   已启用本机 AI 自动英译（agy → grok → codex 自动兜底）');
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

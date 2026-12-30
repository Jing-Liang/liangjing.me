#!/usr/bin/env node
/**
 * Read-Only LAN Mobile Preview Server for liangjing.me Arcade (V13)
 * - Strictly GET/HEAD read-only static files (/arcade/, /about-preview/, /assets/, /qr/)
 * - ZERO site-editor write/deploy endpoints exposed to LAN!
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const ARCADE_DIR = __dirname;
const PUBLIC_ASSETS_DIR = path.join(REPO_ROOT, 'public', 'assets');
const PORT = Number(process.env.ARCADE_LAN_PORT || 4329);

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

function getLanIPv4() {
  const ifaces = os.networkInterfaces();
  const preferred = ['en0', 'en1', 'en2'];
  for (const name of preferred) {
    for (const info of ifaces[name] || []) {
      if (info.family === 'IPv4' && !info.internal) return info.address;
    }
  }
  for (const list of Object.values(ifaces)) {
    for (const info of list || []) {
      if (info.family === 'IPv4' && !info.internal) return info.address;
    }
  }
  return '127.0.0.1';
}

const qrCache = new Map();
function makeQrDataUrl(text) {
  if (qrCache.has(text)) return qrCache.get(text);
  try {
    const swift = `
import Foundation
import CoreImage
import AppKit
let str = CommandLine.arguments[1]
let data = str.data(using: .utf8)!
let filter = CIFilter(name: "CIQRCodeGenerator")!
filter.setValue(data, forKey: "inputMessage")
filter.setValue("M", forKey: "inputCorrectionLevel")
let img = filter.outputImage!.transformed(by: CGAffineTransform(scaleX: 10, y: 10))
let rep = NSBitmapImageRep(ciImage: img)
let png = rep.representation(using: .png, properties: [:])!
print(png.base64EncodedString())
`;
    const b64 = execFileSync('/usr/bin/swift', ['-e', swift, text], {
      encoding: 'utf8',
      timeout: 12000,
    }).trim();
    const url = `data:image/png;base64,${b64}`;
    qrCache.set(text, url);
    return url;
  } catch {
    return '';
  }
}

function sendStaticFile(req, res, fullPath, cacheControl = 'no-store') {
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  const stat = fs.statSync(fullPath);
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': cacheControl,
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(fullPath).pipe(res);
}

function renderQrHtml(ip) {
  const arcadeUrl = `http://${ip}:${PORT}/arcade/`;
  const flipUrl = `http://${ip}:${PORT}/about-preview/`;
  const qrArcade = makeQrDataUrl(arcadeUrl);
  const qrFlip = makeQrDataUrl(flipUrl);
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>手机扫码试玩 · 阿蓝的游乐场 V13</title>
  <style>
    body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;background:#f7f4ec;color:#092541;padding:28px 18px}
    .wrap{max-width:760px;margin:0 auto;background:#fffdf7;border:2px solid #092541;border-radius:20px;padding:24px;box-shadow:0 12px 32px rgba(9,37,65,.12)}
    h1{margin:0 0 6px;font-size:22px}
    .sub{margin:0 0 18px;color:#475569;font-size:13.5px}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}
    .card{background:#fff;border:1.5px solid #cbd5e1;border-radius:16px;padding:18px;text-align:center}
    .card.primary{border-color:#092541;background:linear-gradient(180deg,#fffef7,#fff8dc)}
    .qr{width:220px;height:220px;image-rendering:pixelated;border-radius:10px;border:8px solid #fff;box-shadow:0 4px 16px rgba(9,37,65,.12);background:#fff}
    .tag{display:inline-block;padding:3px 10px;border-radius:999px;background:#ffce19;color:#092541;font-weight:800;font-size:12px;margin-bottom:8px}
    .url{margin:10px 0 0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;word-break:break-all;background:#f1f5f9;padding:7px 10px;border-radius:8px;color:#0f172a}
    .tip{margin-top:16px;font-size:12.5px;color:#475569;line-height:1.6}
  </style>
</head>
<body>
  <div class="wrap">
    <h1>📱 同 Wi-Fi 手机扫码试玩 · 阿蓝的游乐场 V13</h1>
    <p class="sub">纯只读局域网预览服务（仅开放游乐场静态资源，不暴露编辑器写入与上线接口）</p>
    <div class="grid">
      <div class="card primary">
        <span class="tag">推荐 · 七合一游乐场直达</span>
        <div>${qrArcade ? `<img class="qr" src="${qrArcade}" alt="扫码打开七合一游乐场" />` : '<p>二维码生成失败，请直接输入下方网址</p>'}</div>
        <div class="url"><a href="${arcadeUrl}">${arcadeUrl}</a></div>
      </div>
      <div class="card">
        <span class="tag" style="background:#e2e8f0">「关于我」3D 翻牌版</span>
        <div>${qrFlip ? `<img class="qr" src="${qrFlip}" alt="扫码打开3D翻牌版" />` : '<p>二维码生成失败，请直接输入下方网址</p>'}</div>
        <div class="url"><a href="${flipUrl}">${flipUrl}</a></div>
      </div>
    </div>
    <p class="tip">✅ 手机与这台 Mac 连同一个 Wi-Fi，用 iPhone 系统相机或微信扫一扫即可直达。<br/>⚠️ 如果打不开，请检查 Mac「系统设置 → 网络 → 防火墙」是否放行 Node，或确认当前 Wi-Fi 未开启 AP 隔离（公共/公司访客 Wi-Fi 可能会禁止设备互访，换手机热点或家用 Wi-Fi 即可秒连）。</p>
  </div>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Read-only LAN preview');
    return;
  }

  const host = req.headers.host || `127.0.0.1:${PORT}`;
  const url = new URL(req.url || '/', `http://${host}`);
  const pathname = decodeURIComponent(url.pathname);

  if (pathname === '/' || pathname === '/qr' || pathname === '/qr/') {
    const html = renderQrHtml(getLanIPv4());
    const buf = Buffer.from(html, 'utf8');
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': buf.length,
      'Cache-Control': 'no-store',
    });
    res.end(req.method === 'HEAD' ? undefined : buf);
    return;
  }

  if (pathname === '/about-preview' || pathname === '/about-preview/') {
    return sendStaticFile(req, res, path.join(ARCADE_DIR, 'about-flip-preview.html'), 'no-store');
  }

  if (pathname === '/arcade' || pathname.startsWith('/arcade/')) {
    const sub = (pathname === '/arcade' || pathname === '/arcade/')
      ? 'index.html'
      : pathname.replace(/^\/arcade\//, '');
    const full = path.resolve(ARCADE_DIR, sub);
    if (!full.startsWith(path.resolve(ARCADE_DIR) + path.sep) || sub.endsWith('.mjs')) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    return sendStaticFile(req, res, full, 'no-store');
  }

  if (pathname.startsWith('/assets/')) {
    const rel = pathname.replace(/^\/assets\//, '');
    const full = path.resolve(PUBLIC_ASSETS_DIR, rel);
    if (!full.startsWith(path.resolve(PUBLIC_ASSETS_DIR) + path.sep)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    return sendStaticFile(req, res, full, 'public, max-age=300');
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(PORT, '0.0.0.0', () => {
  const ip = getLanIPv4();
  console.log(`\n📱 局域网手机只读试玩服务已启动（端口 ${PORT}）`);
  console.log(`   扫码页（电脑打开）：http://127.0.0.1:${PORT}/qr/`);
  console.log(`   手机直达游乐场：    http://${ip}:${PORT}/arcade/`);
  console.log(`   手机直达 3D 翻牌：  http://${ip}:${PORT}/about-preview/\n`);
});

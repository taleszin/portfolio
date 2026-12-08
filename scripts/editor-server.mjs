#!/usr/bin/env node
// Modo editor do portfólio: servidor local (só 127.0.0.1) que serve o repo e grava
// edições de texto direto no index.html. Zero dependências. Ver scripts/EDITOR.md.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(process.env.PORTFOLIO_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const PORT = Number(process.env.EDITOR_PORT || 4321);
const HOST = '127.0.0.1';
const INDEX = path.join(ROOT, 'index.html');
const PUBLIC_URL = process.env.EDITOR_PUBLIC_URL || 'https://taleszin.github.io/portfolio/';
const TOKEN_FILE = process.env.EDITOR_TOKEN_FILE || path.join(os.homedir(), '.config', 'portfolio-editor', 'token');
const COMMIT_MSG = 'Texto: ajustes pelo modo editor';

const ALLOWED_ORIGINS = new Set([
  'https://taleszin.github.io',
  `http://localhost:${PORT}`,
  `http://127.0.0.1:${PORT}`,
]);
const ALLOWED_HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);

// ---------- token ----------
function loadToken() {
  try {
    const t = fs.readFileSync(TOKEN_FILE, 'utf8').trim();
    if (t.length >= 32) return t;
  } catch {}
  fs.mkdirSync(path.dirname(TOKEN_FILE), { recursive: true, mode: 0o700 });
  const t = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(TOKEN_FILE, t + '\n', { mode: 0o600 });
  return t;
}
const TOKEN = loadToken();
try { fs.chmodSync(TOKEN_FILE, 0o600); } catch {}

function tokenOk(req) {
  const got = Buffer.from(String(req.headers['x-editor-token'] || ''));
  const want = Buffer.from(TOKEN);
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

// ---------- tolerant matching ----------
// Normaliza entidades comuns, espaços e "/>" para comparar o HTML serializado pelo
// navegador com o texto cru do arquivo, guardando o mapa de volta para o offset cru.
function normalize(raw) {
  let out = '';
  const starts = []; const ends = [];
  const push = (s, a, b) => { for (const ch of s) { out += ch; starts.push(a); ends.push(b); } };
  let i = 0;
  const ENT = [['&nbsp;', ' '], ['&#160;', ' '], ['&amp;', '&'], ['&quot;', '"'], ['&#39;', "'"], ['&#x27;', "'"]];
  while (i < raw.length) {
    // espaço (inclui nbsp literal e &nbsp;)
    let j = i; let ws = false;
    for (;;) {
      if (j < raw.length && /[\s ]/.test(raw[j])) { j++; ws = true; continue; }
      if (raw.startsWith('&nbsp;', j)) { j += 6; ws = true; continue; }
      if (raw.startsWith('&#160;', j)) { j += 6; ws = true; continue; }
      break;
    }
    if (ws) {
      // " />" ou "/>" vira ">"
      if (raw.startsWith('/>', j)) { push('>', i, j + 2); i = j + 2; continue; }
      push(' ', i, j); i = j; continue;
    }
    if (raw.startsWith('/>', i)) { push('>', i, i + 2); i += 2; continue; }
    const ent = ENT.find(([e]) => raw.startsWith(e, i));
    if (ent) { push(ent[1], i, i + ent[0].length); i += ent[0].length; continue; }
    push(raw[i], i, i + 1); i++;
  }
  return { out, starts, ends };
}

function findAll(hay, needle) {
  const idx = []; let k = hay.indexOf(needle);
  while (k !== -1) { idx.push(k); k = hay.indexOf(needle, k + 1); }
  return idx;
}

function locate(file, old) {
  const exact = findAll(file, old);
  if (exact.length === 1) return { start: exact[0], end: exact[0] + old.length, how: 'exato' };
  if (exact.length > 1) return { error: 'ambiguous', count: exact.length };
  const nf = normalize(file);
  const no = normalize(old).out.trim();
  if (!no) return { error: 'not_found' };
  const hits = findAll(nf.out, no);
  if (hits.length === 1) {
    const a = hits[0]; const b = a + no.length - 1;
    return { start: nf.starts[a], end: nf.ends[b], how: 'normalizado' };
  }
  if (hits.length > 1) return { error: 'ambiguous', count: hits.length };
  return { error: 'not_found' };
}

const FORBIDDEN = [/<\s*script/i, /\son[a-z]+\s*=/i, /javascript\s*:/i, /<\s*(iframe|object|embed)/i];

// ---------- git ----------
function git(args) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd: ROOT, timeout: 60000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } },
      (err, stdout, stderr) => resolve({ code: err ? (err.code ?? 1) : 0, out: (stdout + stderr).trim() }));
  });
}

async function publish() {
  const br = await git(['branch', '--show-current']);
  if (br.out !== 'main') return [409, { ok: false, reason: `branch atual é "${br.out || '?'}", não main` }];
  const diff = await git(['diff', '--quiet', 'HEAD', '--', 'index.html']);
  if (diff.code === 0) return [200, { ok: true, nothing: true, output: 'Nada para publicar: index.html igual ao último commit.' }];
  const add = await git(['add', 'index.html']);
  if (add.code) return [500, { ok: false, reason: 'git add falhou', output: add.out }];
  // "commit -- index.html" grava só esse arquivo, mesmo que haja outras coisas no stage
  const commit = await git(['commit', '-m', COMMIT_MSG, '--', 'index.html']);
  if (commit.code) return [500, { ok: false, reason: 'git commit falhou', output: commit.out }];
  const push = await git(['push', 'origin', 'main']);
  if (push.code) return [500, { ok: false, reason: 'commit feito, mas o push falhou', output: commit.out + '\n' + push.out }];
  return [200, { ok: true, output: commit.out + '\n' + push.out }];
}

// ---------- http ----------
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.pdf': 'application/pdf',
};

function cors(req, res) {
  const o = req.headers.origin;
  if (o && ALLOWED_ORIGINS.has(o)) {
    res.setHeader('Access-Control-Allow-Origin', o);
    res.setHeader('Vary', 'Origin');
  }
}

function json(req, res, status, obj) {
  cors(req, res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function readBody(req, limit = 1e6) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('body grande demais')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function injectToken(html) {
  const snip = `<script>try{localStorage.setItem('tales-editor',JSON.stringify(${JSON.stringify({ token: TOKEN, port: PORT })}))}catch(e){}</script>`;
  return html.replace(/<head([^>]*)>/i, (m) => m + snip);
}

function serveStatic(req, res, pathname) {
  let rel;
  try { rel = decodeURIComponent(pathname); } catch { res.writeHead(400); return res.end(); }
  if (rel.split('/').some((seg) => seg.startsWith('.'))) { res.writeHead(404); return res.end('não encontrado'); }
  let file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) && file !== ROOT) { res.writeHead(403); return res.end(); }
  try { if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html'); } catch {}
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('não encontrado'); }
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const headers = { 'Content-Type': type, 'Cache-Control': 'no-store' };
    // Token só vai no index.html raiz, aberto direto (navegação de topo, mesma origem ou digitada).
    const site = req.headers['sec-fetch-site']; const dest = req.headers['sec-fetch-dest'];
    if (file === INDEX && (!dest || dest === 'document') && (!site || site === 'none' || site === 'same-origin')) {
      headers['X-Frame-Options'] = 'DENY';
      headers['Content-Security-Policy'] = "frame-ancestors 'none'";
      res.writeHead(200, headers);
      return res.end(injectToken(buf.toString('utf8')));
    }
    if (type.startsWith('text/javascript')) cors(req, res);
    res.writeHead(200, headers);
    res.end(buf);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    // Contra DNS rebinding: só aceita Host local.
    if (!ALLOWED_HOSTS.has(String(req.headers.host || '').toLowerCase())) { res.writeHead(421); return res.end('host inválido'); }
    const origin = req.headers.origin;
    if (origin && !ALLOWED_ORIGINS.has(origin)) return json(req, res, 403, { ok: false, reason: 'origem não permitida' });

    const url = new URL(req.url, `http://${req.headers.host}`);
    const p = url.pathname;

    if (req.method === 'OPTIONS') {
      cors(req, res);
      res.writeHead(204, {
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'X-Editor-Token, Content-Type',
        'Access-Control-Allow-Private-Network': 'true',
        'Access-Control-Max-Age': '600',
      });
      return res.end();
    }

    if (p.startsWith('/__editor/')) {
      const route = p.slice('/__editor/'.length);
      if (route === 'enable' && req.method === 'GET') {
        if (req.headers['sec-fetch-site'] === 'cross-site' || req.headers['sec-fetch-site'] === 'same-site') {
          res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Abra este endereço digitando na barra do navegador.');
        }
        res.writeHead(302, { Location: `${PUBLIC_URL}#editor=${TOKEN}&editor-port=${PORT}`, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
        return res.end();
      }
      if (!tokenOk(req)) return json(req, res, 401, { ok: false, reason: 'token ausente ou inválido' });
      if (route === 'ping' && req.method === 'GET') return json(req, res, 200, { ok: true });
      if (route === 'source' && req.method === 'GET') {
        cors(req, res);
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end(fs.readFileSync(INDEX));
      }
      if (route === 'save' && req.method === 'POST') {
        let body;
        try { body = JSON.parse(await readBody(req)); } catch { return json(req, res, 400, { ok: false, reason: 'JSON inválido' }); }
        const { old: oldS, new: newS } = body || {};
        if (typeof oldS !== 'string' || typeof newS !== 'string' || !oldS.trim()) return json(req, res, 400, { ok: false, reason: 'precisa de {old, new} em texto' });
        if (FORBIDDEN.some((re) => re.test(newS))) return json(req, res, 400, { ok: false, reason: 'conteúdo proibido (script, on*=, javascript:)' });
        const file = fs.readFileSync(INDEX, 'utf8');
        const hit = locate(file, oldS);
        if (hit.error === 'ambiguous') return json(req, res, 409, { ok: false, reason: 'ambiguous', detail: `trecho aparece ${hit.count} vezes no index.html` });
        if (hit.error) return json(req, res, 409, { ok: false, reason: 'not_found', detail: 'trecho original não encontrado no index.html (arquivo mudou?)' });
        const next = file.slice(0, hit.start) + newS + file.slice(hit.end);
        if (next !== file) {
          const tmp = INDEX + '.editor-tmp';
          fs.writeFileSync(tmp, next);
          fs.renameSync(tmp, INDEX);
        }
        console.log(new Date().toISOString(), 'save', hit.how, JSON.stringify(newS.slice(0, 80)));
        return json(req, res, 200, { ok: true, how: hit.how });
      }
      if (route === 'publish' && req.method === 'POST') {
        const [st, obj] = await publish();
        console.log(new Date().toISOString(), 'publish', st, obj.reason || (obj.nothing ? 'nada' : 'ok'));
        return json(req, res, st, obj);
      }
      return json(req, res, 404, { ok: false, reason: 'rota desconhecida' });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    return serveStatic(req, res, p);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(req, res, 500, { ok: false, reason: String(e.message || e) });
  }
});

server.listen(PORT, HOST, () => console.log(`modo editor: http://${HOST}:${PORT}/  raiz=${ROOT}`));

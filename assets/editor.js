// Modo editor do portfólio. Só é carregado pelo trecho no app.js quando há a chave
// 'tales-editor' no localStorage (ou #editor= na URL). Fala com scripts/editor-server.mjs
// em 127.0.0.1; se o servidor não responder, não faz nada.
(() => {
  if (window.__talesEditor) return;
  window.__talesEditor = true;

  const KEY = 'tales-editor';
  const OFF = 'tales-editor-off';
  const RELOADED = 'tales-editor-pt-reload';

  // 1. Token vindo do /__editor/enable chega no hash: guarda e limpa a URL.
  try {
    if (/(^|[#&])editor=/.test(location.hash)) {
      const q = new URLSearchParams(location.hash.slice(1));
      localStorage.setItem(KEY, JSON.stringify({ token: q.get('editor'), port: Number(q.get('editor-port')) || 4321 }));
      sessionStorage.removeItem(OFF);
      history.replaceState(null, '', location.pathname + location.search);
    }
  } catch (e) {}

  let cfg = null;
  try { cfg = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  try { if (sessionStorage.getItem(OFF)) return; } catch (e) {}
  if (!cfg || !cfg.token) return;

  // Só na página inicial (o servidor só edita o index.html).
  const last = location.pathname.split('/').pop();
  if ((last && last !== 'index.html') || /\/blog\//.test(location.pathname)) return;

  const BASE = 'http://127.0.0.1:' + (cfg.port || 4321);
  const api = (route, body) => fetch(BASE + '/__editor/' + route, {
    method: body ? 'POST' : 'GET',
    headers: Object.assign({ 'X-Editor-Token': cfg.token }, body ? { 'Content-Type': 'application/json' } : {}),
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  // ---------- UI ----------
  const css = `
  [data-ed]{-webkit-user-select:text!important;user-select:text!important;cursor:text}
  [data-ed]:hover{outline:1px dashed rgba(124,140,255,.55);outline-offset:3px}
  [data-ed]:focus{outline:1.5px dashed #7c8cff;outline-offset:3px;background:rgba(124,140,255,.06)}
  #ted-bar{position:fixed;right:16px;bottom:16px;z-index:2147483647;display:flex;gap:8px;align-items:center;
    font:500 13px/1.2 system-ui,-apple-system,sans-serif;background:rgba(18,18,24,.92);color:#fff;padding:8px 10px;
    border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.35);backdrop-filter:blur(8px)}
  #ted-bar .ted-label{opacity:.8;padding:0 4px}
  #ted-bar .ted-dot{width:8px;height:8px;border-radius:50%;background:#4ade80;display:inline-block;margin-right:6px}
  #ted-bar button{font:inherit;border:0;border-radius:8px;padding:6px 10px;cursor:pointer;background:#2a2a36;color:#fff}
  #ted-bar button.ted-pub{background:#7c8cff;color:#0b0b12;font-weight:700}
  #ted-bar button:disabled{opacity:.5;cursor:wait}
  #ted-toast{position:fixed;right:16px;bottom:68px;z-index:2147483647;max-width:360px;font:500 13px/1.35 system-ui,sans-serif;
    background:#111;color:#fff;padding:8px 12px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.3);opacity:0;
    transform:translateY(6px);transition:opacity .2s,transform .2s;pointer-events:none;white-space:pre-wrap}
  #ted-toast.on{opacity:1;transform:none}
  #ted-toast.err{background:#7f1d1d}
  #ted-out{position:fixed;right:16px;bottom:68px;z-index:2147483647;width:min(520px,calc(100vw - 32px));max-height:50vh;overflow:auto;
    font:12px/1.4 ui-monospace,Menlo,monospace;background:#111;color:#e5e5e5;padding:12px;border-radius:10px;white-space:pre-wrap;
    box-shadow:0 6px 24px rgba(0,0,0,.4)}
  #ted-out b{font-family:system-ui,sans-serif;display:block;margin-bottom:6px}
  #ted-out button{margin-top:8px;font:12px system-ui;border:0;border-radius:6px;padding:4px 10px;cursor:pointer}`;

  let toastTimer;
  function toast(msg, err) {
    let t = document.getElementById('ted-toast');
    if (!t) { t = document.createElement('div'); t.id = 'ted-toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.toggle('err', !!err); t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), err ? 6000 : 1600);
  }

  function showOutput(title, text) {
    let o = document.getElementById('ted-out');
    if (o) o.remove();
    o = document.createElement('div'); o.id = 'ted-out';
    const b = document.createElement('b'); b.textContent = title;
    const pre = document.createElement('div'); pre.textContent = text || '';
    const close = document.createElement('button'); close.textContent = 'Fechar'; close.onclick = () => o.remove();
    o.append(b, pre, close); document.body.appendChild(o);
  }

  // ---------- origem no arquivo ----------
  const pathOf = (el) => {
    const p = [];
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      p.unshift({ i: Array.prototype.indexOf.call(n.parentElement.children, n), tag: n.tagName });
    }
    return p;
  };
  const byPath = (doc, p) => {
    let n = doc.body;
    for (const step of p) {
      n = n && n.children[step.i];
      if (!n || n.tagName !== step.tag) return null;
    }
    return n;
  };
  const norm = (s) => s.replace(/&nbsp;| /g, ' ').replace(/\s+/g, ' ').trim();

  async function loadSource() {
    const r = await api('source');
    if (!r.ok) throw new Error('não consegui ler o index.html local (' + r.status + ')');
    return new DOMParser().parseFromString(await r.text(), 'text/html');
  }

  async function post(old, neu) {
    const r = await api('save', { old, new: neu });
    let j = {}; try { j = await r.json(); } catch (e) {}
    return { status: r.status, ...j };
  }

  // ---------- edição ----------
  const SIMPLE = new Set(['EM', 'STRONG', 'B', 'I', 'BR', 'A', 'CODE', 'SMALL', 'SUP', 'SUB', 'ABBR', 'MARK', 'S', 'U', 'WBR']);
  const original = new WeakMap();
  const pending = new WeakMap();

  function eligible(el) {
    if (!el.textContent.trim()) return false;
    if (el.matches('.count') || el.querySelector('.count')) return false;
    if (el.closest('#mosaic, .mosaic, button, select, label, [data-ed], #ted-bar')) return false;
    for (const d of el.querySelectorAll('*')) if (!SIMPLE.has(d.tagName)) return false;
    return true;
  }

  function cleanHTML(html, orig) {
    let h = html;
    if (!orig.includes('&nbsp;')) h = h.replace(/&nbsp;/g, ' ');
    if (!/<br>\s*$/.test(orig)) h = h.replace(/(<br>)+\s*$/, '');
    return h;
  }

  async function save(el) {
    if (pending.get(el)) return pending.get(el);
    const job = (async () => {
      const orig = original.get(el);
      if (orig == null) return;
      const neu = cleanHTML(el.innerHTML, orig);
      if (neu === orig) return;
      if (!el.textContent.trim()) { el.innerHTML = orig; toast('Texto vazio não é salvo; voltei ao original.', true); return; }
      try {
        const doc = await loadSource();
        let src = byPath(doc, pathOf(el));
        if (src && norm(src.innerHTML) !== norm(orig)) src = null;
        if (!src) {
          const same = [...doc.body.querySelectorAll(el.tagName)].filter((n) => norm(n.innerHTML) === norm(orig));
          if (same.length === 1) src = same[0];
        }
        let res;
        if (src) {
          res = await post(src.innerHTML, neu);
          // Trecho repetido no arquivo: tenta com a tag inteira e depois com até 3 ancestrais de contexto.
          for (let up = 0, node = src; up < 4 && node && node !== doc.body && res.status === 409 && res.reason === 'ambiguous'; up++, node = node.parentElement) {
            const clone = node.cloneNode(true);
            const rel = []; for (let n = src; n !== node; n = n.parentElement) rel.unshift(Array.prototype.indexOf.call(n.parentElement.children, n));
            let target = clone; for (const i of rel) target = target.children[i];
            target.innerHTML = neu;
            res = await post(node.outerHTML, clone.outerHTML);
          }
        } else {
          res = await post(orig, neu);
        }
        if (res.ok) { original.set(el, neu); toast('salvo'); }
        else {
          const why = res.reason === 'ambiguous' ? 'o trecho aparece mais de uma vez no index.html'
            : res.reason === 'not_found' ? 'não achei o trecho original no index.html (o arquivo mudou? recarregue a página)'
              : (res.reason || 'erro ' + res.status);
          toast('Não salvou: ' + why, true);
        }
      } catch (e) {
        toast('Não salvou: ' + (e.message || e), true);
      }
    })();
    pending.set(el, job);
    try { await job; } finally { pending.delete(el); }
  }

  function makeEditable() {
    const roots = [document.querySelector('main'), document.querySelector('footer')].filter(Boolean);
    let n = 0;
    for (const root of roots) {
      for (const el of root.querySelectorAll('h1,h2,h3,h4,p,li,figcaption,span,em,strong,b')) {
        if (!eligible(el)) continue;
        el.setAttribute('data-ed', '');
        el.contentEditable = 'plaintext-only';
        if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
        el.spellcheck = true;
        n++;
      }
    }
    return n;
  }

  function bindEvents() {
    document.addEventListener('focusin', (e) => {
      const el = e.target.closest && e.target.closest('[data-ed]');
      if (el && !original.has(el)) original.set(el, el.innerHTML);
    });
    document.addEventListener('focusout', (e) => {
      const el = e.target.closest && e.target.closest('[data-ed]');
      if (el) save(el);
    });
    document.addEventListener('keydown', (e) => {
      const el = document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-ed]');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (el) save(el); else toast('Nada em edição.');
        return;
      }
      if (!el) return;
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); el.blur(); }
      if (e.key === 'Escape') { e.preventDefault(); if (original.has(el)) el.innerHTML = original.get(el); el.blur(); }
    }, true);
    // Colar sempre como texto puro.
    document.addEventListener('paste', (e) => {
      const el = e.target.closest && e.target.closest('[data-ed]');
      if (!el) return;
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData('text/plain').replace(/\s*\n\s*/g, ' ');
      document.execCommand('insertText', false, text);
    }, true);
    // Clicar num texto dentro de link edita em vez de navegar; e o botão de idioma fica travado em PT.
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t.closest) return;
      if (t.closest('#lang')) { e.preventDefault(); e.stopImmediatePropagation(); toast('No modo editor a página fica em português.'); return; }
      if (t.closest('[data-ed]') && t.closest('a')) e.preventDefault();
    }, true);
  }

  function toolbar(n) {
    const bar = document.createElement('div'); bar.id = 'ted-bar';
    const label = document.createElement('span'); label.className = 'ted-label';
    label.innerHTML = '<span class="ted-dot"></span>modo editor';
    label.title = n + ' textos editáveis. Salva no index.html do Mac ao sair do campo (ou Cmd+S). O site público só muda depois de Publicar.';
    const pub = document.createElement('button'); pub.className = 'ted-pub'; pub.textContent = 'Publicar';
    const out = document.createElement('button'); out.textContent = 'Sair';
    pub.onclick = async () => {
      if (document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-ed]')) {
        await save(document.activeElement.closest('[data-ed]'));
      }
      if (!confirm('Publicar o index.html?\n\nFaz commit só do index.html na main e push para o GitHub. O site atualiza em 1 ou 2 minutos.')) return;
      pub.disabled = true; pub.textContent = 'Publicando…';
      try {
        const r = await api('publish', {});
        const j = await r.json().catch(() => ({}));
        if (j.ok && j.nothing) showOutput('Nada para publicar', j.output);
        else if (j.ok) showOutput('Publicado. O site atualiza em 1 ou 2 minutos.', j.output);
        else showOutput('Falhou: ' + (j.reason || r.status), j.output || '');
      } catch (e) {
        showOutput('Falhou', String(e.message || e));
      } finally { pub.disabled = false; pub.textContent = 'Publicar'; }
    };
    out.onclick = () => {
      try { localStorage.removeItem(KEY); sessionStorage.setItem(OFF, '1'); } catch (e) {}
      location.reload();
    };
    bar.append(label, pub, out);
    document.body.appendChild(bar);
  }

  async function start() {
    // 2. Servidor no ar? Se não, some em silêncio.
    try {
      const r = await api('ping');
      if (!r.ok) return;
    } catch (e) { return; }

    // 3. Edição só em português.
    let ls = null; try { ls = localStorage.getItem('lang'); } catch (e) {}
    const isEN = !/^pt/i.test(document.documentElement.lang || '') || ls === 'en';
    if (isEN) {
      let again = false; try { again = !!sessionStorage.getItem(RELOADED); } catch (e) {}
      if (!again) {
        try { sessionStorage.setItem(RELOADED, '1'); localStorage.setItem('lang', 'pt'); } catch (e) {}
        location.reload();
      } else toast('Modo editor desligado: a página está em inglês. Volte para PT e recarregue.', true);
      return;
    }
    try { sessionStorage.removeItem(RELOADED); } catch (e) {}

    const style = document.createElement('style'); style.id = 'ted-style'; style.textContent = css;
    document.head.appendChild(style);
    const n = makeEditable();
    bindEvents();
    toolbar(n);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

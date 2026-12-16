import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { decisionPlan, localCompletion, readDraft } from './model.mjs';
import { pathToFileURL } from 'node:url';

const html = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AI Kit Studio · AGUL dev</title><link rel="stylesheet" href="/studio.css">
<div id="app" role="main">Loading AGUL preview…</div><script defer src="/studio.js"></script></html>`;
const json = 'application/json; charset=utf-8';
const csp = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors http://localhost:*; base-uri 'none'; form-action 'none'";
export function makeServer({ complete, getAssets } = {}) {
  let cached;
  const plan = () => cached ??= decisionPlan(complete);
  const assets = getAssets ?? (name => readFile(new URL(name, import.meta.url)));
  return createServer(async (req, res) => {
    function send(code, type, content) {
      res.writeHead(code, {'content-type':type, 'content-security-policy':csp,
        'cache-control':'no-store', 'x-content-type-options':'nosniff', 'referrer-policy':'no-referrer'});
      res.end(type === json ? JSON.stringify(content) : content);
    }
    const origin = 'http://127.0.0.1:' + req.socket.localPort;
    if (req.headers.host !== origin.slice(7)) return send(421, json, {error:'loopback_only'});
    try {
      const route = req.url;
      if (req.method === 'GET' && route === '/studio') return send(200, 'text/html; charset=utf-8', html);
      if (req.method === 'GET' && route === '/studio.js') return send(200, 'text/javascript; charset=utf-8', await assets('./dist/studio.js'));
      if (req.method === 'GET' && route === '/studio.css') return send(200, 'text/css; charset=utf-8', await assets('./studio.css'));
      if (req.method === 'GET' && route === '/api/plan') return send(200, json, await plan());
      if (route === '/api/suggestion-preview' && req.method === 'POST') {
        if (req.headers.origin !== origin || (req.headers['content-type'] ?? '').split(';')[0] !== 'application/json') {
          return send(403, json, {error:'same_origin_json_required'});
        }
        if (Number(req.headers['content-length']) > 4096) {
          req.resume();
          return send(413, json, {error:'request_too_large'});
        }
        let size = 0;
        const chunks = [];
        for await (const chunk of req.iterator({destroyOnReturn:false})) {
          size += chunk.byteLength;
          if (size > 4096) { req.resume(); return send(413, json, {error:'request_too_large'}); }
          chunks.push(chunk);
        }
        let input;
        try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return send(400, json, {error:'invalid_json'}); }
        const draft = readDraft(input);
        if (!draft) return send(422, json, {error:'suggestion_must_have_8_to_500_characters'});
        return send(200, json, {state:'Draft only', suggestion:draft, saved:false, sent:false});
      }
      return send(404, json, {error:'not_found'});
    } catch { if (!res.headersSent) send(500, json, {error:'preview_unavailable'}); }
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const complete = localCompletion(process.env.AGUL_LOCAL_MODEL);
  makeServer({ complete }).listen(47623, '127.0.0.1', () => console.log('AGUL dev: http://127.0.0.1:47623/studio'));
}

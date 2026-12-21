import http from 'node:http';
import https from 'node:https';

const TARGET_HOST = 'biotourchile.cl';
const PORT = Number(process.env.PROXY_PORT) || 8788;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept, X-Requested-With',
  'Access-Control-Max-Age': '3600',
};

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS);
    res.end();
    return;
  }

  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const body = Buffer.concat(chunks);

    const headers = { ...req.headers };
    delete headers.host;
    delete headers.origin;
    delete headers.referer;
    delete headers['content-length'];

    const opts = {
      host: TARGET_HOST,
      port: 443,
      method: req.method,
      path: req.url,
      headers: { ...headers, host: TARGET_HOST },
    };
    if (body.length) opts.headers['content-length'] = Buffer.byteLength(body);

    const up = https.request(opts, (upRes) => {

      const out = { ...upRes.headers };
      for (const k of Object.keys(out)) {
        if (k.toLowerCase().startsWith('access-control-')) delete out[k];
      }
      Object.assign(out, CORS);
      res.writeHead(upRes.statusCode || 502, out);
      upRes.pipe(res);
    });
    up.on('error', (e) => {
      res.writeHead(502, { 'Content-Type': 'application/json', ...CORS });
      res.end(JSON.stringify({ ok: false, error: { mensaje: String(e) } }));
    });
    if (body.length) up.write(body);
    up.end();
  });
});

server.listen(PORT, () => {
  console.log(`[dev-cors-proxy] http://localhost:${PORT} -> https://${TARGET_HOST}`);
});

// Chạy API trên máy: node --env-file=.env.local cong-cu/may-chu-thu.mjs
import http from 'node:http'
import api from '../api/index.js'
http.createServer(async (q, s) => {
  const than = []
  for await (const x of q) than.push(x)
  const r = await api.fetch(new Request('http://' + q.headers.host + q.url, { method: q.method, headers: q.headers, body: than.length ? Buffer.concat(than) : undefined }))
  s.writeHead(r.status, [...r.headers].flat()); s.end(Buffer.from(await r.arrayBuffer()))
}).listen(3001, () => console.log('API: http://localhost:3001'))

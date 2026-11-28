// Tiny fake REST API (no dependencies) so you have something to call.
// Runs on http://localhost:4000 — started automatically by `npm run dev`.
import http from 'node:http'

const PORT = Number(process.env.MOCK_API_PORT || 4000)

let nextId = 4
let todos = [
  { id: 1, title: 'Learn Server Components', done: true },
  { id: 2, title: 'Debug server-side fetch', done: false },
  { id: 3, title: 'Share the tool with the community', done: false },
]

function send(res, status, body, headers = {}) {
  const isJson = body !== undefined && typeof body !== 'string'
  res.writeHead(status, {
    ...(body !== undefined ? { 'content-type': isJson ? 'application/json' : 'text/plain' } : {}),
    'x-request-id': Math.random().toString(36).slice(2, 10),
    ...headers,
  })
  res.end(body === undefined ? undefined : isJson ? JSON.stringify(body) : body)
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => resolve(Buffer.concat(chunks)))
  })
}

function parseJson(req, raw, res) {
  const ctype = req.headers['content-type'] || ''
  if (!ctype.includes('application/json')) {
    send(res, 415, { error: 'Unsupported Media Type', message: `Expected application/json, got "${ctype || 'nothing'}"` })
    return null
  }
  try {
    return JSON.parse(raw.toString() || '{}')
  } catch {
    send(res, 400, { error: 'Bad Request', message: 'Body is not valid JSON' })
    return null
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`)
  const path = url.pathname
  const raw = await readBody(req)
  const idMatch = path.match(/^\/todos\/(\d+)$/)
  const id = idMatch ? Number(idMatch[1]) : null
  const todo = id ? todos.find((t) => t.id === id) : null

  // ---- CRUD ----
  if (path === '/todos' && req.method === 'GET') return send(res, 200, todos)

  if (path === '/todos' && req.method === 'POST') {
    const body = parseJson(req, raw, res)
    if (!body) return
    if (!body.title || typeof body.title !== 'string') {
      return send(res, 422, { error: 'Validation failed', fields: { title: 'title is required' } })
    }
    const created = { id: nextId++, title: body.title, done: false }
    todos.push(created)
    return send(res, 201, created, { location: `/todos/${created.id}` })
  }

  if (id && req.method === 'GET') {
    return todo ? send(res, 200, todo) : send(res, 404, { error: 'Not Found', message: `Todo ${id} does not exist` })
  }

  if (id && req.method === 'PUT') {
    if (!todo) return send(res, 404, { error: 'Not Found', message: `Todo ${id} does not exist` })
    const body = parseJson(req, raw, res)
    if (!body) return
    if (!body.title || typeof body.done !== 'boolean') {
      return send(res, 422, { error: 'Validation failed', message: 'PUT needs the full object: { title, done }' })
    }
    Object.assign(todo, { title: body.title, done: body.done })
    return send(res, 200, todo)
  }

  if (id && req.method === 'PATCH') {
    if (!todo) return send(res, 404, { error: 'Not Found', message: `Todo ${id} does not exist` })
    const body = parseJson(req, raw, res)
    if (!body) return
    Object.assign(todo, body, { id: todo.id })
    return send(res, 200, todo)
  }

  if (id && req.method === 'DELETE') {
    if (!todo) return send(res, 404, { error: 'Not Found', message: `Todo ${id} does not exist` })
    todos = todos.filter((t) => t.id !== id)
    return send(res, 204)
  }

  // ---- special cases for testing ----
  if (path === '/secure/profile') {
    if (req.headers.authorization !== 'Bearer demo-token') {
      return send(res, 401, { error: 'Unauthorized', message: 'Send Authorization: Bearer demo-token' }, { 'www-authenticate': 'Bearer' })
    }
    return send(res, 200, { id: 7, name: 'Mona', email: 'mona@example.com', plan: 'pro' })
  }
  if (path === '/boom') return send(res, 500, { error: 'Internal Server Error', message: 'Database connection lost', traceId: 'abc123' })
  if (path === '/rate-limited') return send(res, 429, { error: 'Too Many Requests' }, { 'retry-after': '30' })
  if (path === '/slow') {
    const ms = Number(url.searchParams.get('ms') || 3000)
    await new Promise((r) => setTimeout(r, ms))
    return send(res, 200, { waited: ms })
  }
  if (path === '/html') {
    return send(res, 200, '<!doctype html><html><body><h1>Login</h1><p>Please sign in</p></body></html>', { 'content-type': 'text/html' })
  }
  if (path === '/old-todos') return send(res, 301, undefined, { location: '/todos' })
  if (path === '/upload' && req.method === 'POST') {
    return send(res, 201, { received: raw.length + ' bytes', contentType: req.headers['content-type']?.split(';')[0] })
  }
  if (path === '/reset' && req.method === 'POST') {
    nextId = 4
    todos = todos.slice(0, 0).concat([
      { id: 1, title: 'Learn Server Components', done: true },
      { id: 2, title: 'Debug server-side fetch', done: false },
      { id: 3, title: 'Share the tool with the community', done: false },
    ])
    return send(res, 200, { ok: true })
  }

  send(res, 404, { error: 'Not Found', message: `${req.method} ${path} is not a route` })
})

server.listen(PORT, () => console.log(`▶ Mock API on http://localhost:${PORT}`))

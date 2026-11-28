'use server'

// Every scenario is a Server Action → the fetch runs on the server (Node.js),
// so you will NOT see it in the browser's Network tab. Watch the terminal
// or open /fetch-inspector instead.
import { updateTag } from 'next/cache'
import { API_URL, readResponse, type ScenarioResult, type Todo } from '@/lib/api'
import type { ScenarioId } from '@/lib/scenarios'

const json = { 'Content-Type': 'application/json', Accept: 'application/json' }

async function firstTodo(): Promise<Todo | undefined> {
  const res = await fetch(`${API_URL}/todos`, { cache: 'no-store' })
  const list: Todo[] = await res.json()
  return list[0]
}

async function run(id: ScenarioId): Promise<Response> {
  switch (id) {
    // ---------- success ----------
    case 'get-all':
      return fetch(`${API_URL}/todos`, { cache: 'no-store', headers: { Accept: 'application/json' } })

    case 'get-one':
      return fetch(`${API_URL}/todos/1`, { cache: 'no-store' })

    case 'post':
      return fetch(`${API_URL}/todos`, {
        method: 'POST',
        headers: json,
        body: JSON.stringify({ title: `New todo at ${new Date().toLocaleTimeString()}` }),
      })

    case 'put': {
      const t = await firstTodo()
      return fetch(`${API_URL}/todos/${t?.id ?? 1}`, {
        method: 'PUT',
        headers: json,
        body: JSON.stringify({ title: 'Replaced with PUT', done: false }),
      })
    }

    case 'patch': {
      const t = await firstTodo()
      return fetch(`${API_URL}/todos/${t?.id ?? 1}`, {
        method: 'PATCH',
        headers: json,
        body: JSON.stringify({ done: !t?.done }),
      })
    }

    case 'delete': {
      const res = await fetch(`${API_URL}/todos`, { cache: 'no-store' })
      const list: Todo[] = await res.json()
      const last = list.at(-1)
      return fetch(`${API_URL}/todos/${last?.id ?? 999}`, { method: 'DELETE' })
    }

    case 'auth-ok':
      return fetch(`${API_URL}/secure/profile`, {
        cache: 'no-store',
        headers: { Authorization: 'Bearer demo-token', 'X-Api-Key': 'super-secret-key' },
      })

    case 'upload': {
      const form = new FormData()
      form.append('title', 'Avatar')
      form.append('file', new Blob(['fake image bytes'], { type: 'image/png' }), 'avatar.png')
      return fetch(`${API_URL}/upload`, { method: 'POST', body: form })
    }

    case 'redirect':
      return fetch(`${API_URL}/old-todos`, { cache: 'no-store' })

    // ---------- errors ----------
    case 'get-404':
      return fetch(`${API_URL}/todos/12345`, { cache: 'no-store' })

    case 'post-422':
      return fetch(`${API_URL}/todos`, { method: 'POST', headers: json, body: JSON.stringify({ title: '' }) })

    case 'post-no-content-type':
      // Bug on purpose: no Content-Type → fetch sends text/plain
      return fetch(`${API_URL}/todos`, { method: 'POST', body: JSON.stringify({ title: 'Oops' }) })

    case 'put-404':
      return fetch(`${API_URL}/todos/12345`, { method: 'PUT', headers: json, body: JSON.stringify({ title: 'x', done: true }) })

    case 'delete-404':
      return fetch(`${API_URL}/todos/12345`, { method: 'DELETE' })

    case 'auth-401':
      return fetch(`${API_URL}/secure/profile`, { cache: 'no-store', headers: { Authorization: 'Bearer wrong-token' } })

    case 'server-500':
      return fetch(`${API_URL}/boom?api_key=my-secret-key`, { cache: 'no-store' })

    case 'rate-429':
      return fetch(`${API_URL}/rate-limited`, { cache: 'no-store' })

    case 'html-instead-of-json':
      return fetch(`${API_URL}/html`, { cache: 'no-store', headers: { Accept: 'application/json' } })

    case 'relative-url':
      // Works in the browser, fails on the server (no base URL there)
      return fetch('/api/todos', { cache: 'no-store' })

    case 'connection-refused':
      return fetch('http://localhost:4999/todos', { cache: 'no-store' })

    case 'timeout':
      return fetch(`${API_URL}/slow?ms=3000`, { cache: 'no-store', signal: AbortSignal.timeout(1000) })
  }
}

export async function runScenario(id: ScenarioId): Promise<ScenarioResult> {
  try {
    const res = await run(id)
    const data = await readResponse(res)
    if (['post', 'put', 'patch', 'delete'].includes(id)) updateTag('todos')
    return { scenario: id, ok: res.ok, status: res.status, data }
  } catch (err) {
    const e = err as Error & { cause?: { code?: string } }
    return { scenario: id, ok: false, error: `${e.name}: ${e.message}${e.cause?.code ? ` (${e.cause.code})` : ''}` }
  }
}

export async function resetData() {
  await fetch(`${API_URL}/reset`, { method: 'POST' })
  updateTag('todos')
}

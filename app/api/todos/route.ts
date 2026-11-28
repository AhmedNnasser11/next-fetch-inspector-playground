// Route Handler that proxies to the mock API.
// Try it from a terminal:
//   curl localhost:3000/api/todos
//   curl -X POST localhost:3000/api/todos -H 'content-type: application/json' -d '{"title":"from curl"}'
import { API_URL } from '@/lib/api'

export async function GET() {
  const res = await fetch(`${API_URL}/todos`, { cache: 'no-store' })
  return Response.json(await res.json(), { status: res.status })
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const res = await fetch(`${API_URL}/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return Response.json(await res.json(), { status: res.status })
}

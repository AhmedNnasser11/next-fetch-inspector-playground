//   curl -X PUT localhost:3000/api/todos/1 -H 'content-type: application/json' -d '{"title":"x","done":true}'
//   curl -X DELETE localhost:3000/api/todos/2
import { API_URL } from '@/lib/api'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params
  const res = await fetch(`${API_URL}/todos/${id}`, { cache: 'no-store' })
  return Response.json(await res.json(), { status: res.status })
}

export async function PUT(request: Request, { params }: Ctx) {
  const { id } = await params
  const res = await fetch(`${API_URL}/todos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: await request.text(),
  })
  return Response.json(await res.json(), { status: res.status })
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params
  const res = await fetch(`${API_URL}/todos/${id}`, { method: 'DELETE' })
  if (res.status === 204) return new Response(null, { status: 204 })
  return Response.json(await res.json(), { status: res.status })
}

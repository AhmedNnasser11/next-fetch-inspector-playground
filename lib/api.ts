export const API_URL = process.env.API_URL ?? 'http://localhost:4000'

export type Todo = { id: number; title: string; done: boolean }

export type ScenarioResult = {
  scenario: string
  ok: boolean
  status?: number
  data?: unknown
  error?: string
}

/** Reads any response safely (JSON, text or empty). */
export async function readResponse(res: Response) {
  if (res.status === 204) return null
  const text = await res.text()
  try {
    return JSON.parse(text)
  } catch {
    return text.length > 300 ? text.slice(0, 300) + '…' : text
  }
}

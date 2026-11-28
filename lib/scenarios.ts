// Shared list (used by the UI). The actual fetch code is in app/actions/scenarios.ts
export type ScenarioId =
  | 'get-all' | 'get-one' | 'post' | 'put' | 'patch' | 'delete' | 'auth-ok' | 'upload' | 'redirect'
  | 'get-404' | 'post-422' | 'post-no-content-type' | 'put-404' | 'delete-404' | 'auth-401' | 'server-500'
  | 'rate-429' | 'html-instead-of-json' | 'relative-url' | 'connection-refused' | 'timeout'

export const SCENARIOS: { group: string; items: { id: ScenarioId; method: string; label: string; hint: string }[] }[] = [
  {
    group: 'Success',
    items: [
      { id: 'get-all', method: 'GET', label: 'List todos', hint: '200 — GET /todos' },
      { id: 'get-one', method: 'GET', label: 'Get todo #1', hint: '200 — GET /todos/1' },
      { id: 'post', method: 'POST', label: 'Create todo', hint: '201 — JSON body + Content-Type' },
      { id: 'put', method: 'PUT', label: 'Replace first todo', hint: '200 — full object' },
      { id: 'patch', method: 'PATCH', label: 'Toggle first todo', hint: '200 — partial update' },
      { id: 'delete', method: 'DELETE', label: 'Delete last todo', hint: '204 — GET list, then DELETE' },
      { id: 'auth-ok', method: 'GET', label: 'Authorized profile', hint: '200 — Bearer token (redacted in logs)' },
      { id: 'upload', method: 'POST', label: 'Upload FormData', hint: '201 — multipart, curl -F' },
      { id: 'redirect', method: 'GET', label: 'Follow a redirect', hint: '301 → 200, shows a warning' },
    ],
  },
  {
    group: 'Errors',
    items: [
      { id: 'get-404', method: 'GET', label: 'Todo that does not exist', hint: '404 Not Found' },
      { id: 'post-422', method: 'POST', label: 'Create without title', hint: '422 validation error' },
      { id: 'post-no-content-type', method: 'POST', label: 'Forgot Content-Type', hint: '415 — classic bug, inspector warns' },
      { id: 'put-404', method: 'PUT', label: 'Update missing todo', hint: '404 on PUT' },
      { id: 'delete-404', method: 'DELETE', label: 'Delete missing todo', hint: '404 on DELETE' },
      { id: 'auth-401', method: 'GET', label: 'Wrong token', hint: '401 Unauthorized' },
      { id: 'server-500', method: 'GET', label: 'Server crash', hint: '500 Internal Server Error' },
      { id: 'rate-429', method: 'GET', label: 'Rate limited', hint: '429 + Retry-After' },
      { id: 'html-instead-of-json', method: 'GET', label: 'Got HTML, wanted JSON', hint: '200 but wrong content, inspector warns' },
      { id: 'relative-url', method: 'GET', label: 'Relative URL on server', hint: 'TypeError — needs absolute URL' },
      { id: 'connection-refused', method: 'GET', label: 'API is down', hint: 'ECONNREFUSED on port 4999' },
      { id: 'timeout', method: 'GET', label: 'Timeout after 1s', hint: 'AbortSignal.timeout on a 3s endpoint' },
    ],
  },
]

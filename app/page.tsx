import { API_URL, type Todo } from '@/lib/api'
import Playground from './playground'

// Server Component: this fetch runs on the server and is cached for 30s
// with the "todos" tag. Reload the page and the inspector shows
// "⚡ served by the Next.js cache".
async function getTodos(): Promise<Todo[] | null> {
  try {
    const res = await fetch(`${API_URL}/todos`, { next: { revalidate: 30, tags: ['todos'] } })
    return res.ok ? res.json() : null
  } catch {
    return null
  }
}

export default async function Home() {
  const todos = await getTodos()

  return (
    <main>
      <header className="top">
        <div>
          <h1>Fetch Playground</h1>
          <p className="muted">
            Every button runs a <code>fetch()</code> on the <b>server</b>. Your browser's Network tab won't show it.
            Watch the terminal, or open the inspector.
          </p>
        </div>
        <a className="btn primary" href="/fetch-inspector" target="_blank">
          Open Fetch Inspector ↗
        </a>
      </header>

      <section className="card">
        <h2>Todos <span className="muted small">(Server Component · revalidate 30s · tag "todos")</span></h2>
        {todos === null ? (
          <p className="err">Mock API is not reachable on {API_URL}. Start it with <code>npm run dev</code>.</p>
        ) : todos.length === 0 ? (
          <p className="muted">No todos left.</p>
        ) : (
          <ul className="todos">
            {todos.map((t) => (
              <li key={t.id}>
                <span className={t.done ? 'done' : ''}>{t.done ? '✓' : '○'} {t.title}</span>
                <span className="muted small">#{t.id}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Playground />
    </main>
  )
}

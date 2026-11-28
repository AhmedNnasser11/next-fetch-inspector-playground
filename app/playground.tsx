'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { resetData, runScenario } from './actions/scenarios'
import { SCENARIOS, type ScenarioId } from '@/lib/scenarios'
import type { ScenarioResult } from '@/lib/api'

export default function Playground() {
  const [result, setResult] = useState<ScenarioResult | null>(null)
  const [running, setRunning] = useState<ScenarioId | 'all' | null>(null)
  const [pending, startTransition] = useTransition()
  const router = useRouter()

  const run = (id: ScenarioId) => {
    setRunning(id)
    startTransition(async () => {
      setResult(await runScenario(id))
      setRunning(null)
      router.refresh()
    })
  }

  const runAll = () => {
    setRunning('all')
    startTransition(async () => {
      let last: ScenarioResult | null = null
      for (const g of SCENARIOS) for (const s of g.items) last = await runScenario(s.id)
      setResult(last)
      setRunning(null)
      router.refresh()
    })
  }

  return (
    <>
      <div className="toolbar">
        <button className="btn" onClick={runAll} disabled={pending}>
          {running === 'all' ? 'Running all…' : '▶ Run all scenarios'}
        </button>
        <button className="btn" onClick={() => startTransition(async () => { await resetData(); setResult(null); router.refresh() })} disabled={pending}>
          ↺ Reset data
        </button>
      </div>

      <div className="grid">
        {SCENARIOS.map((g) => (
          <section key={g.group} className="card">
            <h2 className={g.group === 'Errors' ? 'err' : 'ok'}>{g.group}</h2>
            <div className="list">
              {g.items.map((s) => (
                <button key={s.id} className="scenario" onClick={() => run(s.id)} disabled={pending}>
                  <span className={`method m-${s.method}`}>{s.method}</span>
                  <span className="label">
                    {s.label}
                    <span className="muted small">{s.hint}</span>
                  </span>
                  {running === s.id && <span className="spin">…</span>}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="card">
        <h2>Last result</h2>
        {!result ? (
          <p className="muted">Click a scenario.</p>
        ) : (
          <>
            <p>
              <b>{result.scenario}</b>{' '}
              {result.error ? (
                <span className="err">{result.error}</span>
              ) : (
                <span className={result.ok ? 'ok' : 'err'}>HTTP {result.status}</span>
              )}
            </p>
            {'data' in result && <pre>{JSON.stringify(result.data, null, 2) ?? 'null (empty body)'}</pre>}
          </>
        )}
      </section>
    </>
  )
}

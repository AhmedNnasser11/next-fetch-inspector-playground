// Starts the mock API and `next dev` together (Ctrl+C stops both).
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const extra = process.argv.slice(2) // e.g. --webpack

const procs = [
  spawn(process.execPath, [path.join(root, 'scripts/mock-api.mjs')], { stdio: 'inherit', cwd: root }),
  spawn(process.execPath, [path.join(root, 'node_modules/next/dist/bin/next'), 'dev', ...extra], {
    stdio: 'inherit',
    cwd: root,
  }),
]

const stop = () => {
  for (const p of procs) p.kill('SIGTERM')
  process.exit()
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
for (const p of procs) p.on('exit', (code) => code && stop())

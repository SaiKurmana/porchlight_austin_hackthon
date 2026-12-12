import { resources } from '../../../lib/resources'
import { check } from '../../../lib/verify.mjs'
import { getJson, incr, setJson } from '../../../lib/store'

type Entry = { status: string; mode: string; at: string; partial?: boolean }
type Snapshot = { at: string; items: Record<string, Entry> }
const KEY = 'status:v1'
const FRESH_MS = 10 * 60 * 1000
const reply = (o: object, status = 200) =>
  Response.json(o, { status, headers: { 'cache-control': 'no-store' } })

// Cheap read: no Tavily credits are used.
export async function GET() {
  return reply((await getJson<Snapshot>(KEY)) || { at: '', items: {} })
}

// Run every check once, using the server key if present. Results are shared and
// cached, so repeated clicks by many visitors cost one run per ten minutes.
export async function POST(req: Request) {
  if (req.headers.get('sec-fetch-site') === 'cross-site') return reply({ error: 'invalid' }, 403)
  const prior = await getJson<Snapshot>(KEY)
  if (prior && Date.now() - Date.parse(prior.at) < FRESH_MS) return reply({ ...prior, cached: true })
  // At most one real run per minute and eight per day, regardless of who asks.
  if ((await incr('statusrun:min:' + Math.floor(Date.now() / 60000), 120)) > 1 && prior)
    return reply({ ...prior, cached: true })
  if ((await incr('statusrun:day:' + new Date().toISOString().slice(0, 10), 86400)) > 8 && prior)
    return reply({ ...prior, cached: true })
  const key = process.env.TAVILY_API_KEY?.trim() || ''
  const items: Record<string, Entry> = { ...(prior?.items || {}) }
  const queue = [...resources]
  let stop = false
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let r = queue.shift(); r && !stop; r = queue.shift()) {
        try {
          const out = await check(r, key)
          items[r.id] = { status: out.status, mode: out.mode, partial: out.partial, at: new Date().toISOString() }
        } catch (e) {
          if (e instanceof Error && ['auth', 'quota'].includes(e.message)) stop = true
          items[r.id] = { status: 'unavailable', mode: key ? 'tavily' : 'direct', at: new Date().toISOString() }
        }
      }
    }),
  )
  const snap: Snapshot = { at: new Date().toISOString(), items }
  await setJson(KEY, snap, 30 * 86400)
  return reply(snap)
}

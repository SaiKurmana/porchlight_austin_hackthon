// Small key-value store. Uses Upstash Redis (REST) when configured so limits and
// results survive restarts and are shared across server instances. Otherwise falls
// back to process memory, which is fine for local use.
const url = () => (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').replace(/\/$/, '')
const token = () => process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || ''
export const shared = () => !!(url() && token())

const mem = new Map<string, { v: string; exp: number }>()

async function redis(commands: (string | number)[][]) {
  const r = await fetch(url() + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(4000),
  })
  if (!r.ok) throw Error('store')
  return (await r.json()) as { result: unknown }[]
}

export async function incr(key: string, ttl: number): Promise<number> {
  if (shared()) {
    try {
      const [n] = await redis([['INCR', key], ['EXPIRE', key, ttl, 'NX']])
      return Number(n.result)
    } catch {
      // fall through to memory if the store is briefly unreachable
    }
  }
  const now = Date.now()
  const cur = mem.get(key)
  const n = cur && cur.exp > now ? Number(cur.v) + 1 : 1
  mem.set(key, { v: String(n), exp: cur && cur.exp > now ? cur.exp : now + ttl * 1000 })
  if (mem.size > 5000) for (const [k, e] of mem) if (e.exp <= now) mem.delete(k)
  return n
}

export async function getJson<T>(key: string): Promise<T | null> {
  if (shared()) {
    try {
      const [g] = await redis([['GET', key]])
      return g.result ? (JSON.parse(String(g.result)) as T) : null
    } catch {
      return null
    }
  }
  const e = mem.get(key)
  return e && e.exp > Date.now() ? (JSON.parse(e.v) as T) : null
}

export async function setJson(key: string, value: unknown, ttl: number) {
  const v = JSON.stringify(value)
  if (shared()) {
    try {
      await redis([['SET', key, v, 'EX', ttl]])
      return
    } catch {
      // fall through
    }
  }
  mem.set(key, { v, exp: Date.now() + ttl * 1000 })
}

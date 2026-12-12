import { resources } from '../../../lib/resources'
import { check } from '../../../lib/verify.mjs'
function key() {
  return process.env.TAVILY_API_KEY?.trim()
}
function reply(o: object, status = 200) {
  return Response.json(o, { status, headers: { 'cache-control': 'no-store' } })
}
export function GET() {
  return reply({ configured: !!key() })
}
const cooldown = new Map<string, number>()
// Shared-key protection. In-memory, so per server instance; pair with a Tavily spending cap.
const PER_IP = Number(process.env.CHECKS_PER_IP_HOUR) || 10
const PER_DAY = Number(process.env.CHECKS_PER_DAY) || 300
const hits = new Map<string, number[]>()
let day = { date: '', n: 0 }
function limited(ip: string) {
  const now = Date.now()
  const today = new Date(now).toISOString().slice(0, 10)
  if (day.date !== today) day = { date: today, n: 0 }
  if (day.n >= PER_DAY) return true
  const recent = (hits.get(ip) || []).filter((t) => t > now - 3600000)
  if (recent.length >= PER_IP) {
    hits.set(ip, recent)
    return true
  }
  recent.push(now)
  hits.set(ip, recent)
  day.n++
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => t > now - 3600000)) hits.delete(k)
  return false
}
export async function POST(req: Request) {
  if (
    req.headers.get('sec-fetch-site') === 'cross-site' ||
    req.headers.get('content-type') !== 'application/json'
  )
    return reply({ error: 'invalid' }, 403)
  const raw = await req.text()
  if (raw.length > 420) return reply({ error: 'invalid' }, 400)
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    return reply({ error: 'invalid' }, 400)
  }
  const item = resources.find((x) => x.id === body?.id)
  if (!item || Object.keys(body).some((n) => n !== 'key' && n !== 'id'))
    return reply({ error: 'invalid' }, 400)
  if (body.key && !/^tvly-[a-zA-Z0-9_-]{8,200}$/.test(body.key)) return reply({ error: 'auth' }, 400)
  const serverKey = key()
  if (serverKey && !body.key) {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
    if (limited(ip)) return reply({ error: 'quota' }, 429)
    if ((cooldown.get(item.id) || 0) > Date.now()) return reply({ error: 'wait' }, 429)
    cooldown.set(item.id, Date.now() + 30000)
  }
  try {
    return reply({ ...(await check(item, body.key || serverKey)), at: new Date().toISOString() })
  } catch (e) {
    return reply(
      { error: e instanceof Error && ['auth', 'quota'].includes(e.message) ? e.message : 'failed' },
      502,
    )
  }
}

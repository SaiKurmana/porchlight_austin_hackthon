import { resources } from '../lib/resources.ts'
import { check } from '../lib/verify.mjs'
const args = process.argv.slice(2)
const useTavily = args.includes('--tavily')
const id = args.find((x) => !x.startsWith('--'))
const key = useTavily ? process.env.TAVILY_API_KEY : ''
if (useTavily && !key)
  throw Error('Set TAVILY_API_KEY in your environment or .env.local.')
const targets = resources.filter((item) => !id || item.id === id)
if (!targets.length) throw Error('Unknown service ID. See lib/resources.ts.')
for (const item of targets) {
  try {
    const result = await check(item, key)
    console.log(
      JSON.stringify({
        id: item.id,
        checkedAt: new Date().toISOString(),
        ...result,
      }),
    )
    if (result.partial || ['review', 'unavailable'].includes(result.status))
      process.exitCode = 1
  } catch (error) {
    console.error(item.id, error.message)
    process.exitCode = 1
    if (['quota', 'auth'].includes(error.message)) break
  }
}

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { check } from '../lib/verify.mjs'
import { resources } from '../lib/resources.ts'

const rent = resources.find((r) => r.id === 'rent')
const body =
  'Information about the Austin Public Health Neighborhood Services Unit. Call the rent and utility office at (512) 972-5780 for more information.'
test('All listings and language variants have contact paths and sources', () => {
  assert.equal(resources.length, 18)
  assert.equal(new Set(resources.map((r) => r.id)).size, 18)
  for (const r of resources) {
    for (const k of ['summary', 'action', 'prepare', 'ask'])
      assert.ok(r[k].length === 2 && r[k].every((x) => x.length > 9))
    assert.ok(r.phone || r.mode === 'web' || r.mode === 'walk')
    assert.equal(new URL(r.url).protocol, 'https:')
    if (r.point)
      assert.ok(
        r.address && r.point[0] > 30.17 && r.point[0] < 30.4 && r.point[1] < -97.6 && r.point[1] > -97.85,
      )
  }
})
test('Tavily restricts discovery, uses curated extraction targets and never passes a secret into results', async () => {
  const calls = [],
    key = 'test-key'
  const r = await check(rent, key, async (url, opts) => {
    assert.equal(opts.headers.Authorization, 'Bearer ' + key)
    const params = JSON.parse(opts.body)
    calls.push(url)
    if (url.endsWith('/search')) {
      assert.deepEqual(params.include_domains, ['austintexas.gov'])
      return Response.json({
        results: [
          { url: rent.url, title: 'Rental assistance' },
          { url: 'https://austintexas.gov.example.com/', title: 'Untrusted' },
          { url: 'javascript:alert(1)', title: 'Script' },
        ],
      })
    }
    assert.deepEqual(params.urls, [rent.url, rent.more])
    return Response.json({ results: [{ url: rent.url, raw_content: body }] })
  })
  assert.deepEqual(calls, ['https://api.tavily.com/search', 'https://api.tavily.com/extract'])
  assert.equal(r.status, 'match')
  assert.equal(r.links.length, 1)
  assert.ok(!JSON.stringify(r).includes(key))
})
test('Changed contact number prompts review, failed requests stay unverified', async () => {
  const page = await check(rent, '', async () => new Response(body.replace('5780', '5781')))
  assert.equal(page.status, 'review')
  assert.equal(
    (await check(rent, '', async () => new Response('Forbidden', { status: 403 }))).status,
    'unavailable',
  )
  await assert.rejects(() => check(rent, 'bad', async () => new Response('', { status: 401 })), /auth/)
})
test('Related search hits cannot verify a number after an extraction failure', async () => {
  const data = await check(rent, 'test', async (u) =>
    u.endsWith('extract')
      ? new Response('', { status: 503 })
      : Response.json({ results: [{ title: 'City', content: body, url: rent.url }] }),
  )
  assert.equal(data.status, 'unavailable')
  assert.equal(data.partial, true)
})
test('Vanity-spelled phone numbers still match', async () => {
  const r = await check(rent, '', async () =>
    new Response('Call us at 512-972-LINE (5780) Monday to Friday for rent and utility help from Austin Public Health staff.'),
  )
  assert.equal(r.status, 'match')
})

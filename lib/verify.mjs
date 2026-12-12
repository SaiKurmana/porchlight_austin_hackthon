// Only curated provider URLs and preset searches can leave the server.
function root(raw) {
  return new URL(raw).hostname.replace(/^www\./, '')
}
function allowed(raw, domains) {
  try {
    const u = new URL(raw)
    return (
      u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      !u.port &&
      domains.some((d) => u.hostname === d || u.hostname.endsWith('.' + d))
    )
  } catch {
    return false
  }
}
function clean(v) {
  return v
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>|&[a-z]+;|&#\d+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
function compare(body, item) {
  const value = clean(body)
  if (
    !value ||
    value.length < 90 ||
    /Just a moment\.\.\.|Checking your browser|Access Denied|captcha verification/i.test(value.slice(0, 200))
  )
    return 'unavailable'
  if (!item.phone) return 'found'
  const digits = item.phone.replace(/\D/g, '')
  // Allow vanity spellings such as 956-996-TRLA (8752) between the exchange and last four digits.
  const head = digits.slice(0, -4).split('').join('[ ()+.–—-]{0,5}')
  return new RegExp('(?:^|[^0-9])' + head + '[^0-9]{0,14}' + digits.slice(-4) + '(?:$|[^0-9])').test(value)
    ? 'match'
    : 'review'
}
export async function check(item, key, request = fetch) {
  const domains = Array.from(new Set([root(item.url), ...(item.more ? [root(item.more)] : [])]))
  const urls = [item.url, ...(item.more ? [item.more] : [])]
  if (!key) {
    const result = await Promise.all(
      urls.map(async (url) => {
        try {
          const res = await request(url, {
            redirect: 'error',
            signal: AbortSignal.timeout(6500),
            headers: { Accept: 'text/html' },
          })
          if (!res.ok || Number(res.headers.get('content-length')) > 1500000) return 'unavailable'
          return compare((await res.text()).slice(0, 1500000), item)
        } catch {
          return 'unavailable'
        }
      }),
    )
    const status = ['match', 'found', 'review', 'unavailable'].find((x) => result.includes(x))
    const i = result.indexOf(status)
    return { mode: 'direct', status, url: urls[i], links: [] }
  }
  const query = item.search || item.title + ' Austin Texas ' + item.summary[0] + ' contact eligibility hours'
  const post = async (endpoint, payload) => {
    const r = await request('https://api.tavily.com/' + endpoint, {
      method: 'POST',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(13000),
    })
    if (!r.ok)
      throw Error(
        [401, 403].includes(r.status) ? 'auth' : [429, 432, 433].includes(r.status) ? 'quota' : 'failed',
      )
    const data = await r.json()
    if (!Array.isArray(data.results)) throw Error('failed')
    return data.results.filter((x) => allowed(x.url, domains))
  }
  const [search, extract] = await Promise.allSettled([
    post('search', {
      query,
      search_depth: 'basic',
      include_domains: domains,
      include_answer: false,
      max_results: 4,
      max_age_hours: 24,
    }),
    post('extract', { urls, extract_depth: 'basic', format: 'markdown', include_images: false }),
  ])
  if (search.status === 'rejected' && extract.status === 'rejected') throw search.reason
  const pages = extract.status === 'fulfilled' ? extract.value : []
  const results = pages
    .filter((x) =>
      urls.some(
        (url) =>
          root(url) === root(x.url) &&
          new URL(url).pathname.replace(/\/$/, '') === new URL(x.url).pathname.replace(/\/$/, ''),
      ),
    )
    .map((x) => ({ status: compare(x.raw_content || '', item), url: x.url }))
  const best =
    results.find((r) => r.status === 'match' || r.status === 'found') ||
    results.find((r) => r.status === 'review')
  const links =
    search.status === 'fulfilled'
      ? search.value
          .filter((x) => typeof x.title === 'string' && x.title.length > 1)
          .slice(0, 3)
          .map((x) => ({ title: clean(x.title).slice(0, 125), url: x.url }))
      : []
  return {
    mode: 'tavily',
    status: best?.status || 'unavailable',
    url: best?.url || item.url,
    links,
    partial: search.status === 'rejected' || extract.status === 'rejected',
  }
}

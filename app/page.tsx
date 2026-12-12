'use client'
import { useEffect, useRef, useState } from 'react'
import {
  Bookmark,
  Globe2,
  Search,
  SlidersHorizontal,
  Check,
  MapPin,
  Compass,
  X,
  Phone,
  ChevronDown,
  ChevronRight,
  ArrowDownWideNarrow,
  Map as MapIcon,
  List,
  Printer,
  Trash2,
  Info,
  Clock3,
  Globe,
  MessageCircle,
  Navigation,
  LockKeyhole,
  PhoneCall,
} from 'lucide-react'
import {
  categories,
  methods,
  resources,
  type Category,
  type Resource,
  type Method,
  type Pair,
} from '../lib/resources'
import AustinMap, { KindIcon, miles, type Point } from './Map'
import Source from './Source'
type Plan = Record<string, { step: number; date: string }>
type Modal = 'plan' | 'guide' | 'filter' | 'about' | Resource | null
const status: Pair[] = [
  ['To contact', 'Por contactar'],
  ['Contacted', 'Contactado'],
  ['Follow up', 'Dar seguimiento'],
  ['Done', 'Listo'],
]
const groups: Record<Resource['agency'], Pair> = {
  City: ['City of Austin', 'Ciudad de Austin'],
  County: ['Travis County', 'Condado de Travis'],
  Partner: ['Community provider', 'Organización comunitaria'],
  State: ['Statewide service', 'Servicio estatal'],
}
const list = Object.keys(categories) as Category[]
const situations: [Pair, Pair, string[]][] = [
  [
    ['I need somewhere to stay tonight', 'Necesito dónde dormir esta noche'],
    [
      'Call 211 for current options at any hour. For city shelter waitlists, contact Sunrise on weekdays. Call before traveling.',
      'Llama al 211 a cualquier hora. Para las listas municipales, contacta a Sunrise entre semana. Llama antes de ir.',
    ],
    ['211', 'sunrise', 'family', 'arch', 'eighth'],
  ],
  [
    ['I’m behind on rent', 'Debo renta'],
    [
      'Start with the city’s Rent & Utility line. If you have an eviction notice, contact legal aid promptly as well.',
      'Empieza con la línea municipal de renta y servicios. Si recibiste un aviso de desalojo, pide ayuda legal cuanto antes.',
    ],
    ['rent', 'navigator', 'svdp', 'trla'],
  ],
  [
    [
      'I have a notice or landlord issue',
      'Tengo un aviso o problema con el propietario',
    ],
    [
      'For eviction papers, call legal aid and mention any court date first. For repairs or disputes, call the Tenants Council.',
      'Si recibiste documentos de desalojo, llama a asistencia legal y menciona la fecha judicial. Para reparaciones o conflictos llama al consejo de inquilinos.',
    ],
    ['trla', 'atc', 'ruiz'],
  ],
  [
    ['I can’t pay a utility bill', 'No puedo pagar los servicios'],
    [
      'For a City of Austin bill, start with Plus 1. Mention any shutoff date when calling.',
      'Para una factura municipal, empieza con Plus 1. Indica la fecha de corte al llamar.',
    ],
    ['plus', 'rent', 'central', 'delvalle'],
  ],
  [
    ['I need longer-term housing', 'Necesito vivienda a largo plazo'],
    [
      'If you’re without housing, ask for a Coordinated Assessment. If you’re looking for lower rent, start with the city’s apartment search.',
      'Si estás sin hogar, pide una evaluación coordinada. Para renta más baja, usa el buscador de apartamentos de la ciudad.',
    ],
    ['ahost', 'sunrise', 'urban', 'court'],
  ],
  [
    ['I’m helping someone else', 'Estoy ayudando a otra persona'],
    [
      'Austin 311 can connect a neighbor to city services. Ask about outreach without posting anyone’s location publicly.',
      'Austin 311 puede conectar a tu vecino con servicios municipales. Pide apoyo sin publicar su ubicación.',
    ],
    ['city', '211', 'sunrise'],
  ],
]
function plain(str: string) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}
function matches(r: Resource, query: string) {
  const s = plain(
    [
      r.title,
      r.es,
      r.tags,
      r.address,
      r.phone,
      ...groups[r.agency],
      ...r.summary,
      ...r.action,
      ...categories[r.kind],
      ...methods[r.mode],
      ...(r.also || []).flatMap((a) => categories[a]),
    ].join(' '),
  )
  const parts = plain(query)
    .split(' ')
    .filter(
      (x) =>
        ![
          'i',
          'the',
          'for',
          'in',
          'my',
          'with',
          'a',
          'to',
          'help',
          'need',
          'de',
          'con',
          'me',
          'mi',
          'la',
          'el',
          'necesito',
          'ayuda',
          'para',
        ].includes(x),
    )
  if (!plain(query)) return true
  if (parts.length === 0) return true
  return parts.every(
    (p) =>
      s.includes(p) ||
      (p === 'evicted' && s.includes('eviction')) ||
      (p === 'housing' && r.kind === 'housing') ||
      (p === 'shelters' && s.includes('shelter')) ||
      (p === 'rent' && r.kind === 'rent'),
  )
}
function number(phone: string) {
  return 'tel:' + phone.replace(/-/g, '')
}
function getName(r: Resource, l: number) {
  return (l && r.es) || r.title
}
function Dialog({
  children,
  close,
  title,
}: {
  children: React.ReactNode
  close: () => void
  title: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => {
      d.close()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      aria-label={title}
    >
      <div className="inside">
        <button className="icon close" aria-label={title} onClick={close}>
          <X size={21} />
        </button>
        {children}
      </div>
    </dialog>
  )
}
function Filter({
  lang,
  selected,
  only,
  apply,
}: {
  lang: number
  selected: Method[]
  only: boolean
  apply: (sel: Method[], only: boolean) => void
}) {
  const [m, change] = useState(selected),
    [p, place] = useState(only)
  return (
    <>
      <h2>{lang ? 'Filtros' : 'Filters'}</h2>
      <p>
        {lang
          ? 'Selecciona una o más formas de contacto.'
          : 'Choose one or more ways to get started.'}
      </p>
      <div className="checks">
        {(Object.keys(methods) as Method[]).map((k) => (
          <label key={k}>
            <input
              type="checkbox"
              checked={m.includes(k)}
              onChange={() =>
                change(m.includes(k) ? m.filter((x) => x !== k) : m.concat(k))
              }
            />
            {methods[k][lang]}
          </label>
        ))}
      </div>
      <label className="only">
        <input type="checkbox" checked={p} onChange={() => place(!p)} />
        {lang
          ? 'Solo servicios con ubicación en el mapa'
          : 'Only show services with map pins'}
      </label>
      <div className="actions">
        <button
          className="textbtn"
          onClick={() => {
            change([])
            place(false)
          }}
        >
          {lang ? 'Borrar' : 'Clear filters'}
        </button>
        <button className="solid" onClick={() => apply(m, p)}>
          {lang ? 'Aplicar' : 'Apply filters'}
        </button>
      </div>
    </>
  )
}
export default function Home() {
  const [lang, L] = useState(0),
    [cat, C] = useState<Category>('all'),
    [q, Q] = useState(''),
    [sort, S] = useState('default')
  const [modes, M] = useState<Method[]>([]),
    [only, O] = useState(false),
    [modal, show] = useState<Modal>(null),
    [returnPlan, R] = useState(false)
  const [plan, P] = useState<Plan>({}),
    [loc, position] = useState<Point | null>(null),
    [busy, B] = useState(false),
    [active, A] = useState('')
  const [map, V] = useState(false),
    [big, G] = useState(false),
    [toast, T] = useState(''),
    [guide, H] = useState(-1)
  const [remember, writable] = useState(true)
  const session = useRef(''),
    results = useRef<HTMLDivElement>(null),
    search = useRef<HTMLInputElement>(null)
  const t = (a: string, b: string) => (lang ? b : a)
  const name = (r: Resource) => getName(r, lang)
  const back = () => {
    if (returnPlan) {
      R(false)
      show('plan')
    } else show(null)
  }
  const count = Object.keys(plan).length
  type Vs = { status: string; mode: string; at: string }
  const [vstat, setV] = useState<{ at: string; items: Record<string, Vs> }>({ at: '', items: {} }),
    [verifying, setVerifying] = useState(false)
  useEffect(() => {
    fetch('/api/status')
      .then((r) => r.json())
      .then((d) => {
        if (d?.items && Object.keys(d.items).length) setV(d)
        else verifyAll()
      })
      .catch(() => {})
  }, [])
  async function verifyAll() {
    setVerifying(true)
    try {
      const r = await fetch('/api/status', { method: 'POST' })
      const d = await r.json()
      if (d?.items) setV(d)
      else T(t('Could not run the checks. Try again soon.', 'No se pudo consultar. Inténtalo de nuevo.'))
    } catch {
      T(t('Could not run the checks. Try again soon.', 'No se pudo consultar. Inténtalo de nuevo.'))
    } finally {
      setVerifying(false)
    }
  }
  const clock = (iso: string) =>
    new Date(iso).toLocaleTimeString(lang ? 'es-US' : 'en-US', {
      timeZone: 'America/Chicago',
      hour: 'numeric',
      minute: '2-digit',
    }) + ' CT'
  const seen = Object.values(vstat.items)
  const nOk = seen.filter((v) => v.status === 'match').length
  const nPage = seen.filter((v) => v.status === 'found').length
  const nReview = seen.filter((v) => v.status === 'review').length
  const stamp = (r: Resource) => {
    const v = vstat.items[r.id]
    if (!v || v.status === 'unavailable') return null
    const via = v.mode === 'tavily' ? 'Tavily' : t('page check', 'consulta')
    const text =
      v.status === 'match'
        ? t('Phone confirmed on source page', 'Teléfono confirmado en la fuente')
        : v.status === 'found'
          ? t('Source page responded', 'La fuente respondió')
          : t('Review number before calling', 'Revisa el número antes de llamar')
    return (
      <span className={'stamp ' + (v.status === 'review' ? 'warn' : 'ok')}>
        {v.status === 'review' ? '⚠' : '✓'} {text} · {via} · {clock(v.at)}
      </span>
    )
  }
  const more = modes.length + Number(only)
  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem('porchlight-plan') || '{}')
      P(
        Object.fromEntries(
          resources
            .filter(
              (r) =>
                value[r.id] &&
                Number.isInteger(value[r.id].step) &&
                status[value[r.id].step] &&
                typeof value[r.id].date === 'string',
            )
            .map((r) => [r.id, value[r.id]]),
        ),
      )
      L(localStorage.getItem('porchlight-lang') === 'es' ? 1 : 0)
    } catch {
      writable(false)
    }
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang ? 'es' : 'en'
  }, [lang])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => T(''), 4000)
    return () => clearTimeout(id)
  }, [toast])
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !modal) G(false)
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [modal])
  useEffect(() => {
    results.current?.scrollTo(0, 0)
    A('')
  }, [cat, q, sort, modes, only, guide])
  function save(p: Plan) {
    P(p)
    try {
      localStorage.setItem('porchlight-plan', JSON.stringify(p))
    } catch {
      writable(false)
      T(
        t(
          'Storage unavailable. Changes last until refresh.',
          'Sin almacenamiento. Los cambios durarán hasta recargar.',
        ),
      )
    }
  }
  function toggle(id: string) {
    const p = { ...plan }
    if (p[id]) {
      delete p[id]
      T(t('Removed from My plan', 'Se eliminó de Mi plan'))
    } else {
      p[id] = { step: 0, date: '' }
      T(
        t(
          'Saved to My plan on this device',
          'Guardado en Mi plan en este dispositivo',
        ),
      )
    }
    save(p)
  }
  function reset() {
    Q('')
    C('all')
    M([])
    O(false)
    H(-1)
    S('default')
  }
  function locate() {
    if (loc) {
      S('distance')
      return
    }
    const bad = () => {
      B(false)
      T(
        t(
          'Location unavailable. Search by ZIP code instead.',
          'Ubicación no disponible. Busca por código postal.',
        ),
      )
    }
    if (!navigator.geolocation) {
      bad()
      return
    }
    B(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        B(false)
        position([coords.latitude, coords.longitude])
        S('distance')
        T(
          t(
            'Sorted by straight-line distance',
            'Ordenado por distancia en línea recta',
          ),
        )
      },
      bad,
      { timeout: 9000, maximumAge: 120000 },
    )
  }
  const row = guide >= 0 ? situations[guide] : null
  const data = resources.filter(
    (r) =>
      (!row || row[2].includes(r.id)) &&
      (cat === 'all' || cat === r.kind || r.also?.includes(cat)) &&
      (!only || !!r.point) &&
      (!modes.length || modes.includes(r.mode)) &&
      matches(r, q),
  )
  const distance = (r: Resource) =>
    loc && r.point ? miles(loc, r.point) : Infinity
  if (sort === 'alpha') data.sort((a, b) => name(a).localeCompare(name(b)))
  else if (sort === 'distance' && loc)
    data.sort((a, b) => distance(a) - distance(b))
  else if (row) data.sort((a, b) => row[2].indexOf(a.id) - row[2].indexOf(b.id))
  useEffect(() => {
    if (!data.some((r) => r.point) && q) V(false)
  }, [q])
  const item = typeof modal === 'object' && modal ? modal : null
  const mark = (r: Resource) => (
    <button
      className={'icon save ' + (plan[r.id] ? 'saved' : '')}
      aria-pressed={!!plan[r.id]}
      onClick={() => toggle(r.id)}
      aria-label={
        (plan[r.id] ? t('Remove ', 'Quitar ') : t('Save ', 'Guardar ')) +
        name(r)
      }
    >
      <Bookmark size={21} fill={plan[r.id] ? 'currentColor' : 'none'} />
    </button>
  )
  const locName = (r: Resource) =>
    r.address
      ? r.address.split(',')[0]
      : r.mode === 'web'
        ? t('Online', 'En línea')
        : r.phone
  const badge = (r: Resource) => (
    <span className="badge" data-c={r.kind}>
      <KindIcon kind={r.kind} size={24} />
    </span>
  )
  const choose = (id: number) => {
    reset()
    H(id)
    V(false)
    show(null)
  }
  return (
    <main>
      <header>
        <button
          className="brand"
          aria-label={t('Porchlight home', 'Inicio')}
          onClick={() => {
            reset()
            V(false)
            G(false)
            window.scrollTo(0, 0)
          }}
        >
          <img src="/favicon.svg" alt="" />
          Porchlight
        </button>
        <span className="citytag">
          <MapPin size={17} /> Austin, TX
        </span>
        <nav>
          <button className="quiet help" onClick={() => show('guide')}>
            <Compass size={19} />
            {t('Help me choose', 'Ayúdame a elegir')}
          </button>
          <button
            className="quiet language"
            aria-label={t('Español', 'English')}
            onClick={() => {
              L(1 - lang)
              try {
                localStorage.setItem('porchlight-lang', lang ? 'en' : 'es')
              } catch {}
            }}
          >
            <Globe2 size={18} />
            <span>{t('Español', 'English')}</span>
            <b>{t('ES', 'EN')}</b>
          </button>
          <button className="solid plan" onClick={() => show('plan')}>
            <Bookmark size={18} />
            {t('My plan', 'Mi plan')}
            {!!count && <b>{count}</b>}
          </button>
        </nav>
      </header>
      <section className="banner">
        <div className="art" />
        <div className="intro">
          <h1>{t('Housing help in Austin', 'Ayuda de vivienda en Austin')}</h1>
          <p>
            {t(
              'Find local services, see how to get help, and plan your next steps.',
              'Encuentra servicios locales y organiza tus próximos pasos.',
            )}
          </p>
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault()
              search.current?.blur()
              if (!data.some((d) => d.point)) V(false)
              results.current?.scrollTo(0, 0)
              if (innerWidth < 800)
                document
                  .querySelector('.filters')
                  ?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <Search size={21} aria-hidden />
            <input
              ref={search}
              type="search"
              placeholder={t(
                'Search by service, provider, or ZIP code',
                'Busca por servicio, proveedor o código postal',
              )}
              aria-label={t('Search services', 'Buscar servicios')}
              value={q}
              onChange={(e) => {
                H(-1)
                Q(e.target.value)
              }}
            />
            {q && (
              <button
                className="icon"
                type="button"
                aria-label={t('Clear search', 'Borrar búsqueda')}
                onClick={() => {
                  Q('')
                  search.current?.focus()
                }}
              >
                <X size={18} />
              </button>
            )}
            <button type="submit" className="solid">
              {t('Search', 'Buscar')}
            </button>
          </form>
          <button className="mobilehelp quiet" onClick={() => show('guide')}>
            <Compass size={17} />
            {t('Help me choose', 'Ayúdame a elegir')}
          </button>
        </div>
      </section>
      <div className="filters">
        <div className="pills">
          {list.map((id) => (
            <button
              className="pill"
              key={id}
              aria-pressed={cat === id && !row}
              data-c={id}
              onClick={() => {
                H(-1)
                C(id)
              }}
            >
              <KindIcon kind={id} size={18} />
              {categories[id][lang]}
            </button>
          ))}
        </div>
        <button
          className="pill advanced"
          aria-label={t('More filters', 'Más filtros')}
          onClick={() => show('filter')}
        >
          <SlidersHorizontal size={17} />
          <span>{t('Filters', 'Filtros')}</span>
          {!!more && <b>{more}</b>}
        </button>
      </div>
      <div className={'workspace ' + (map ? 'showmap' : '')}>
        <section className="results">
          <div className="result-head">
            <h2 aria-live="polite">
              {data.length}{' '}
              {data.length === 1
                ? t('resource', 'recurso')
                : t('resources', 'recursos')}
            </h2>
            <label className="order">
              <ArrowDownWideNarrow size={17} />
              {busy
                ? t('Locating…', 'Buscando…')
                : sort === 'default'
                  ? t('Recommended', 'Sugeridos')
                  : sort === 'alpha'
                    ? 'A–Z'
                    : t('Nearest', 'Más cercanos')}
              <ChevronDown size={15} />
              <select
                aria-label={t('Sort resources', 'Ordenar recursos')}
                value={sort}
                onChange={(e) =>
                  e.target.value === 'distance' ? locate() : S(e.target.value)
                }
              >
                <option value="default">{t('Recommended', 'Sugeridos')}</option>
                <option value="alpha">A–Z</option>
                <option value="distance">
                  {t('Nearest to me', 'Cerca de mí')}
                </option>
              </select>
            </label>
            <button
              className="viewbtn"
              onClick={() => {
                V(!map)
                if (!map)
                  document
                    .querySelector('.filters')
                    ?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              {map ? <List size={17} /> : <MapIcon size={16} />}
              {map ? t('List', 'Lista') : t('Map', 'Mapa')}
            </button>
          </div>
          <div className="verify">
            <button className="outline" disabled={verifying} onClick={verifyAll}>
              <Check size={16} />
              {verifying
                ? t('Checking all sources…', 'Consultando todas las fuentes…')
                : t('Check all sources with Tavily', 'Consultar todas las fuentes con Tavily')}
            </button>
            <span role="status">
              {vstat.at
                ? t(
                    nOk + ' phones confirmed · ' + nPage + ' pages responded · ' + nReview + ' to review · ' + clock(vstat.at),
                    nOk + ' teléfonos confirmados · ' + nPage + ' fuentes respondieron · ' + nReview + ' por revisar · ' + clock(vstat.at),
                  )
                : t('Not checked yet', 'Aún sin consultar')}
            </span>
          </div>
          <div className="scroll" ref={results}>
            {row && (
              <div className="advice">
                <button
                  className="icon"
                  aria-label={t(
                    'Clear recommendations',
                    'Quitar recomendaciones',
                  )}
                  onClick={reset}
                >
                  <X size={18} />
                </button>
                <b>{row[0][lang]}</b>
                <p>{row[1][lang]}</p>
              </div>
            )}
            {!data.length && (
              <div className="empty">
                <Search />
                <h3>{t('No matching resources', 'No hay resultados')}</h3>
                <p>
                  {t(
                    'Try a service like “rent” or “shelter”, or call 211 for more options.',
                    'Busca “renta” o “refugio”, o llama al 211 para más opciones.',
                  )}
                </p>
                <button className="outline" onClick={reset}>
                  {t('Reset search and filters', 'Borrar búsqueda y filtros')}
                </button>
              </div>
            )}
            {data.map((r) => (
              <article
                key={r.id}
                className={'resource ' + (active === r.id ? 'selected' : '')}
                onMouseEnter={() => A(r.id)}
                onMouseLeave={() => A('')}
              >
                <button
                  className="openCard"
                  onFocus={() => A(r.id)}
                  onBlur={() => A('')}
                  onClick={() => show(r)}
                >
                  {badge(r)}
                  <span className="details">
                    <strong>{name(r)}</strong>
                    <span className="description">{r.summary[lang]}</span>
                    <span className="meta">
                      <span className="tag" data-c={r.kind}>
                        {methods[r.mode][lang]}
                      </span>
                      {r.mode !== 'web' && (
                        <span className="addr">
                          {r.address ? (
                            <MapPin size={15} />
                          ) : (
                            <Phone size={14} />
                          )}{' '}
                          {locName(r)}
                          {loc && r.point
                            ? ' · ' + distance(r).toFixed(1) + ' mi'
                            : ''}
                        </span>
                      )}
                    </span>
                    {stamp(r)}
                  </span>
                </button>
                {mark(r)}
              </article>
            ))}
            <footer>
              <button className="quiet" onClick={() => show('about')}>
                <Info size={15} />
                {t(
                  'About Porchlight & our sources',
                  'Acerca de Porchlight y las fuentes',
                )}
              </button>
              <p>
                {t(
                  'Independent guide. Confirm availability before traveling. For immediate danger, call 911.',
                  'Guía independiente. Confirma disponibilidad antes de ir. Si hay peligro inmediato, llama al 911.',
                )}
              </p>
            </footer>
          </div>
        </section>
        <div className={'mapbox ' + (big ? 'expanded' : '')}>
          <AustinMap
            data={data}
            active={active}
            lang={lang}
            open={(r) => {
              A('')
              show(r)
            }}
            hover={A}
            pos={loc}
            busy={busy}
            locate={locate}
            big={big}
            expand={() => G(!big)}
          />
        </div>
      </div>
      {toast && !modal && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {modal && (
        <Dialog
          key={item?.id || String(modal)}
          close={back}
          title={t('Close', 'Cerrar')}
        >
          {modal === 'filter' && (
            <Filter
              lang={lang}
              selected={modes}
              only={only}
              apply={(m, p) => {
                M(m)
                O(p)
                show(null)
              }}
            />
          )}
          {modal === 'guide' && (
            <>
              <h2>{t('What do you need?', '¿Qué necesitas?')}</h2>
              <p>
                {t(
                  'Choose a situation for suggested contacts and a first step.',
                  'Elige una situación para ver contactos y un primer paso.',
                )}
              </p>
              <div className="choices">
                {situations.map(([s], i) => (
                  <button key={i} onClick={() => choose(i)}>
                    {s[lang]}
                    <ChevronRight size={17} />
                  </button>
                ))}
              </div>
              <p>
                {t(
                  'For urgent housing referrals, call ',
                  'Para referencias urgentes, llama al ',
                )}
                <a href="tel:211">211</a>.{' '}
                {t(
                  'For immediate danger, call',
                  'Si hay peligro inmediato, llama al',
                )}{' '}
                <a href="tel:911">911</a>.
              </p>
              <button className="textbtn" onClick={() => show('about')}>
                <Info size={16} />
                {t('How Porchlight works', 'Cómo funciona Porchlight')}
              </button>
            </>
          )}
          {modal === 'about' && (
            <>
              <h2>{t('About Porchlight', 'Acerca de Porchlight')}</h2>
              <p>
                {t(
                  'Porchlight is an independent guide for Austin and Travis County. It does not submit applications or contact providers for you.',
                  'Porchlight es una guía independiente para Austin y el condado de Travis. No envía solicitudes ni contacta a proveedores en tu nombre.',
                )}
              </p>
              <h3>{t('Why housing?', '¿Por qué vivienda?')}</h3>
              <p>
                {t(
                  'In Austin’s 2025 community survey, reducing homelessness ranked first among major city services for improvement. In city consultations, local providers identified the difficulty of navigating multiple agencies as a major barrier.',
                  'En la encuesta municipal de 2025, reducir la falta de vivienda fue la primera prioridad de mejora entre los servicios principales. En las consultas municipales, los proveedores identificaron la dificultad de tratar con varias organizaciones como una barrera importante.',
                )}
              </p>
              <a
                href="https://www.austintexas.gov/budget-excellence/community-survey"
                target="_blank"
                rel="noreferrer"
              >
                {t('Austin Community Survey', 'Encuesta municipal de Austin')}
              </a>
              <p>
                <a
                  href="https://services.austintexas.gov/edims/document.cfm?id=454925#page=171"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t(
                    'City housing needs assessment',
                    'Evaluación de necesidades de vivienda',
                  )}
                </a>
              </p>
              <h3>{t('How to use this map', 'Cómo usar el mapa')}</h3>
              <p>
                {t(
                  'Pins show provider locations, including offices that require a call first. Nearby pins may be offset. Use the listed address for directions. Phone and online services also appear in the list. ZIP search matches addresses and listed service areas only.',
                  'Los marcadores indican ubicaciones, incluso oficinas que requieren una llamada previa. Los puntos cercanos pueden estar desplazados. Usa la dirección para llegar. La lista incluye servicios telefónicos y en línea. El código postal busca en direcciones y zonas indicadas.',
                )}
              </p>
              <a
                target="_blank"
                rel="noreferrer"
                href="https://www.austintexas.gov/opennow"
              >
                {t('City of Austin Open Now map', 'Mapa municipal Open Now')}
              </a>
              <h3>{t('Updates & privacy', 'Cambios y privacidad')}</h3>
              <p>
                {t(
                  'Open any resource to check its published number or connect Tavily for related provider pages. Only the public resource ID and an optional API key go to the server for checks. Searches, distance calculations and saved plans stay in your browser. Anyone using this browser can see the plan.',
                  'Abre un recurso para comprobar su número o conectar Tavily y buscar páginas relacionadas. Solo se envían al servidor el identificador público y una clave opcional. Las búsquedas, distancias y planes se guardan en el navegador. Cualquiera con acceso a este navegador puede ver el plan.',
                )}
              </p>
              <a
                href="https://data.austintexas.gov/Locations-and-Maps/Addresses/9s7j-tygf"
                target="_blank"
                rel="noreferrer"
              >
                {t('Austin address data', 'Direcciones de Austin')}
              </a>
            </>
          )}
          {modal === 'plan' && (
            <>
              <h2>{t('My plan', 'Mi plan')}</h2>
              <p className="privacy">
                <LockKeyhole size={16} />
                {remember
                  ? t(
                      'Saved in this browser only. Anyone using it can see your plan. Dates are for your reference and do not send alerts.',
                      'Guardado solo en este navegador. Quien tenga acceso puede ver tu plan. Las fechas no envían alertas.',
                    )
                  : t(
                      'Storage unavailable. Your plan will clear on refresh.',
                      'Sin almacenamiento. El plan se borrará al recargar.',
                    )}
              </p>
              {!count ? (
                <div className="empty">
                  <Bookmark />
                  <h3>
                    {t('Save your first resource', 'Guarda tu primer recurso')}
                  </h3>
                  <p>
                    {t(
                      'Use the bookmark beside a service to track calls and follow-up dates.',
                      'Usa el marcador junto a un servicio para seguir llamadas y fechas.',
                    )}
                  </p>
                  <button
                    className="solid"
                    onClick={() => {
                      reset()
                      V(false)
                      back()
                    }}
                  >
                    {t('Browse resources', 'Ver recursos')}
                  </button>
                </div>
              ) : (
                <>
                  {resources
                    .filter((r) => plan[r.id])
                    .map((r) => (
                      <section key={r.id} className="savedrow">
                        <div>
                          <button
                            onClick={() => {
                              R(true)
                              show(r)
                            }}
                          >
                            {name(r)}
                          </button>
                          <button
                            className="icon"
                            aria-label={t('Remove ', 'Quitar ') + name(r)}
                            onClick={() => toggle(r.id)}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                        {r.phone && <a href={number(r.phone)}>{r.phone}</a>}
                        <p>{r.action[lang]}</p>
                        <div className="inputs">
                          <label>
                            {t('Status', 'Estado')}
                            <select
                              value={plan[r.id].step}
                              onChange={(e) =>
                                save({
                                  ...plan,
                                  [r.id]: {
                                    ...plan[r.id],
                                    step: Number(e.target.value),
                                  },
                                })
                              }
                            >
                              {status.map((s, i) => (
                                <option key={i} value={i}>
                                  {s[lang]}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            {t('Follow-up date', 'Fecha de seguimiento')}
                            <input
                              type="date"
                              value={plan[r.id].date}
                              onChange={(e) =>
                                save({
                                  ...plan,
                                  [r.id]: {
                                    ...plan[r.id],
                                    date: e.target.value,
                                  },
                                })
                              }
                            />
                          </label>
                        </div>
                      </section>
                    ))}
                  <button
                    className="solid print"
                    onClick={() => window.print()}
                  >
                    <Printer size={17} />
                    {t('Print plan', 'Imprimir plan')}
                  </button>
                </>
              )}
            </>
          )}
          {item && (
            <>
              <div className="side-head">
                {badge(item)}
                <span>
                  {categories[item.kind][lang]} · {groups[item.agency][lang]}
                </span>
              </div>
              <h2>{name(item)}</h2>
              <p>{item.summary[lang]}</p>
              <div className="contact">
                <strong>
                  <PhoneCall size={18} />
                  {methods[item.mode][lang]}
                </strong>
                {item.hours && (
                  <span>
                    <Clock3 size={17} />
                    {item.hours[lang]} CT
                  </span>
                )}
                {item.address && (
                  <span>
                    <MapPin size={17} />
                    {item.address}
                  </span>
                )}
              </div>
              <h3>{t('Start here', 'Primer paso')}</h3>
              <p>{item.action[lang]}</p>
              <div className="actions">
                {item.phone ? (
                  <a className="solid" href={number(item.phone)}>
                    <Phone size={17} />
                    {t('Call', 'Llamar')} {item.phone}
                  </a>
                ) : (
                  <a
                    className="solid"
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Globe size={17} />
                    {t('Visit website', 'Ir al sitio')}
                  </a>
                )}
                <button className="outline" onClick={() => toggle(item.id)}>
                  {plan[item.id] ? <Check size={17} /> : <Bookmark size={17} />}
                  {plan[item.id]
                    ? t('Saved to plan', 'Guardado')
                    : t('Save to plan', 'Guardar')}
                </button>
              </div>
              {item.address && ['walk', 'clinic'].includes(item.mode) && (
                <a
                  className="textbtn directions"
                  target="_blank"
                  rel="noreferrer"
                  href={
                    'https://www.google.com/maps/dir/?api=1&destination=' +
                    encodeURIComponent(
                      item.address.replace(/, (\d{5})$/, ', Austin, TX $1'),
                    )
                  }
                >
                  <Navigation size={16} />
                  {t('Get directions', 'Cómo llegar')}
                </a>
              )}
              <h3>{t('Before you reach out', 'Antes de contactar')}</h3>
              <p>{item.prepare[lang]}</p>
              <div className="script">
                <h3>
                  <MessageCircle size={17} />
                  {t('What to ask', 'Qué preguntar')}
                </h3>
                <p>“{item.ask[lang]}”</p>
              </div>
              <Source item={item} session={session} lang={lang} />
            </>
          )}
        </Dialog>
      )}
    </main>
  )
}

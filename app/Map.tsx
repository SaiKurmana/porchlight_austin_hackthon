'use client'
import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import {
  Plus,
  Minus,
  Maximize,
  Minimize,
  LocateFixed,
  Scan,
  House,
  Scale,
  HandCoins,
  BedDouble,
  Zap,
  LayoutGrid,
  MapPin,
} from 'lucide-react'
import { type Resource, type Category } from '../lib/resources'
export const icons = {
  all: LayoutGrid,
  rent: HandCoins,
  shelter: BedDouble,
  bills: Zap,
  legal: Scale,
  housing: House,
}
export function KindIcon({ kind, size = 20 }: { kind: Category; size?: number }) {
  const Icon = icons[kind]
  return <Icon size={size} strokeWidth={2.1} aria-hidden />
}
export type Point = [number, number]
export function miles(a: Point, b: Point) {
  return Math.hypot((a[0] - b[0]) * 69, (a[1] - b[1]) * 59.7)
}
const labels: [string, number, number, string?][] = [
  ['Austin', 30.268, -97.754, 'city'],
  ['HYDE PARK', 30.309, -97.733],
  ['ROSEDALE', 30.315, -97.752],
  ['MUELLER', 30.3, -97.696],
  ['EAST AUSTIN', 30.267, -97.711],
  ['SOUTH AUSTIN', 30.215, -97.766],
  ['ZILKER', 30.248, -97.778],
  ['SOUTH CONGRESS', 30.233, -97.754],
  ['WEST LAKE HILLS', 30.296, -97.804],
  ['MONTOPOLIS', 30.239, -97.691],
  ['RIVERSIDE', 30.236, -97.728],
  ['BARTON HILLS', 30.239, -97.794],
  ['TRAVIS HEIGHTS', 30.244, -97.737],
  ['DEL VALLE', 30.205, -97.65],
  ['WINDSOR PARK', 30.313, -97.685],
  ['TARRYTOWN', 30.293, -97.77],
  ['BRENTWOOD', 30.336, -97.733],
  ['SUNSET VALLEY', 30.224, -97.814],
  ['BARTON CREEK', 30.282, -97.866],
  ['ST. EDWARD’S', 30.228, -97.76],
  ['EAST MLK', 30.283, -97.687],
  ['WEST CAMPUS', 30.29, -97.746],
  ['NORTH LOOP', 30.321, -97.724],
  ['ALLANDALE', 30.337, -97.749],
  ['ROLLINGWOOD', 30.276, -97.79],
  ['OAK HILL', 30.235, -97.863],
  ['SOUTHEAST AUSTIN', 30.201, -97.714],
  ['DOWNTOWN', 30.271, -97.742],
  ['CHERRYWOOD', 30.292, -97.717],
  ['BOULDIN CREEK', 30.248, -97.76],
  ['DOVE SPRINGS', 30.191, -97.748],
  ['NORTH AUSTIN', 30.365, -97.71],
  ['CENTRAL EAST AUSTIN', 30.272, -97.722],
  ['SOUTH LAMAR', 30.231, -97.783],
  ['GEORGIAN ACRES', 30.353, -97.694],
  ['UNIVERSITY OF TEXAS', 30.285, -97.734],
  ['35', 30.2941, -97.721, 'interstate'],
  ['35', 30.219, -97.752, 'interstate'],
  ['1', 30.309, -97.766, 'road'],
  ['1', 30.244, -97.808, 'road'],
  ['290', 30.231, -97.799, 'road'],
  ['71', 30.218, -97.704, 'road'],
  ['183', 30.262, -97.679, 'road'],
  ['290', 30.326, -97.67, 'road'],
  ['360', 30.286, -97.826, 'road'],
  ['183', 30.36, -97.72, 'road'],
  ['Lady Bird Lake', 30.253, -97.732, 'water'],
  ['Lake Austin', 30.307, -97.79, 'water'],
]
function xy([lat, lng]: Point) {
  return [
    ((lng / 360) * 4096 + 2048 - 934) / 4,
    (2048 - (2048 * Math.asinh(Math.tan((Math.PI * lat) / 180))) / Math.PI - 1685) / 4,
  ] as Point
}
const atx = xy([30.267, -97.732])
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
type Props = {
  data: Resource[]
  lang: number
  open: (r: Resource) => void
  active: string
  hover: (v: string) => void
  big: boolean
  expand: () => void
  pos: Point | null
  locate: () => void
  busy: boolean
}
export default function AustinMap({
  data,
  lang,
  open,
  active,
  hover,
  big,
  expand,
  pos,
  locate,
  busy,
}: Props) {
  const frame = useRef<HTMLDivElement>(null)
  const [dim, size] = useState<Point>([760, 540])
  const [zoom, Z] = useState(1),
    [delta, D] = useState<Point>([0, 0])
  const drag = useRef<number[] | null>(null)
  const t = (a: string, b: string) => (lang ? b : a)
  const key = data
    .map((x) => x.id)
    .sort()
    .join()
  const reset = () => {
    Z(1)
    D([0, 0])
  }
  useLayoutEffect(() => {
    const el = frame.current!
    const obs = new ResizeObserver(([event]) => size([event.contentRect.width, event.contentRect.height]))
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  useEffect(reset, [key, big])
  const [w, h] = dim
  const locs = data.filter((r) => r.point).map((item) => ({ item, p: xy(item.point!) }))
  const cx = locs.map((p) => p.p[0]),
    cy = locs.map((p) => p.p[1])
  let center: Point = [...atx]
  const many = key.split(',').length > 9
  if (locs.length) center = [(Math.min(...cx) + Math.max(...cx)) / 2, (Math.min(...cy) + Math.max(...cy)) / 2]
  if (many && w / h > 1.25) center[0] = atx[0]
  const fit = Math.max(
    1,
    Math.min(
      (w - 88) / (Math.max(...cx) - Math.min(...cx) || 0.001),
      (h - 92) / (Math.max(...cy) - Math.min(...cy) || 0.001),
      many ? 1e4 : 3450,
    ),
  )
  const minW = Math.max(w, (h * 4) / 3) + 1
  const base = Math.max(minW, locs.length ? fit : Math.min(w * 1.95, h * 2.55))
  const total = Math.max(minW, base * zoom)
  const left = clamp(w / 2 - (center[0] + delta[0]) * total, w - total, 0),
    top = clamp(h / 2 + 9 - (center[1] + delta[1]) * total, h - total * 0.75, 0)
  function toScreen(p: Point) {
    return [left + p[0] * total, top + p[1] * total]
  }
  const change = (n: number) => Z(Math.min(Math.max(5, 8500 / base), Math.max(minW / base, zoom * n)))
  function shift(x: number, y: number) {
    D([
      clamp((w / 2 - left - x) / total, w / 2 / total, 1 - w / 2 / total) - center[0],
      clamp((h / 2 + 9 - top - y) / total, h / 2 / total, 0.75 - h / 2 / total) - center[1],
    ])
  }
  const placed: number[][] = []
  const pins = locs.map(({ item, p }) => {
    const [a, b] = toScreen(p)
    let x = a,
      y = b - 17
    if (x > w - 82 && y > h - 217 && x < w + 20 && y < h + 10) x = w - 86
    if (x > w - 82 && y < 84 && x < w + 20 && y > -10) x = w - 86
    const overlap = (u: number, v: number) => placed.some(([xx, yy]) => Math.hypot(u - xx, v - yy) < 41)
    if (overlap(x, y)) {
      for (let n = 0; n < 36; n++) {
        let f = Math.floor(n / 8) + 1,
          r = [-1, 1, 0, 0.5, -0.5, 0.75, -0.75, 1.5][n % 8] * Math.PI
        const u = a + Math.cos(r) * 44 * f,
          v = b - 17 + Math.sin(r) * 44 * f
        if (u > 22 && u < w - 22 && v > 22 && v < h - 30 && !overlap(u, v)) {
          x = u
          y = v
          break
        }
      }
    }
    placed.push([x, y])
    return { item, x, y, a, b }
  })
  const labelBoxes: number[][] = []
  const txt = labels.map(([title, lat, lng, kind]) => {
    let [x, y] = toScreen(xy([lat, lng]))
    if (kind === 'city' && total < 2500) {
      x = toScreen(xy([30.267, -97.738]))[0] - 100
      y = toScreen(xy([30.267, -97.738]))[1] - 16
    }
    const radius = kind === 'city' ? 39 : kind === 'road' || kind === 'interstate' ? 14 : 3.5 * title.length
    if (
      (x > w - radius - 70 && (y < 80 || y > h - 205)) ||
      x < radius ||
      x > w - radius ||
      y < 10 ||
      y > h - 16 ||
      labelBoxes.some(([a, b, c]) => Math.abs(x - a) < c + radius + 8 && Math.abs(y - b) < 31) ||
      placed.some(([a, b]) => Math.abs(x - a) < radius + 19 && Math.abs(y - b) < (kind === 'city' ? 28 : 24))
    )
      return null
    labelBoxes.push([x, y, radius])
    return (
      <span key={title + lat} className={'map-label ' + (kind || '')} style={{ left: x, top: y }}>
        {title}
      </span>
    )
  })
  const mark = pos && toScreen(xy(pos))
  useEffect(() => {
    if (pos) {
      const [x, y] = xy(pos)
      if (x > 0 && x < 1 && y > 0 && y < 0.75) D([x - center[0], y - center[1]])
    }
  }, [pos])
  return (
    <div
      className={'map-frame ' + (big ? 'bigmap' : '')}
      ref={frame}
      aria-label={t('Map of housing services', 'Mapa de servicios de vivienda')}
      role="region"
    >
      <div
        className="movemap"
        tabIndex={0}
        role="group"
        aria-label={t(
          'Pan with the arrow keys. Zoom with + and −.',
          'Mueve con las flechas. Acerca con + y aleja con −.',
        )}
        onKeyDown={(e) => {
          if (['+', '=', '-', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
            e.preventDefault()
            if (e.key === '-') change(0.75)
            else if (e.key === '+' || e.key === '=') change(1.33)
            else
              shift(
                e.key === 'ArrowLeft' ? 70 : e.key === 'ArrowRight' ? -70 : 0,
                e.key === 'ArrowUp' ? 70 : e.key === 'ArrowDown' ? -70 : 0,
              )
          }
        }}
        onDoubleClick={() => change(1.5)}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = [e.clientX, e.clientY]
        }}
        onPointerMove={(e) => {
          if (drag.current && e.currentTarget.hasPointerCapture(e.pointerId)) {
            shift(e.clientX - drag.current[0], e.clientY - drag.current[1])
            drag.current = [e.clientX, e.clientY]
          }
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerUp={() => (drag.current = null)}
      >
        <img
          alt=""
          src="/austin.svg"
          draggable={false}
          style={{ width: total, height: total * 0.75, transform: 'translate(' + left + 'px,' + top + 'px)' }}
        />
        {txt}
        <svg width="100%" height="100%" aria-hidden>
          {pins.map(({ x, y, a, b, item }) =>
            Math.hypot(x - a, y - b) > 24 ? (
              <g key={item.id}>
                <path d={'M' + x + ' ' + y + 'L' + a + ' ' + b} stroke="#506078" strokeWidth="1.5" />
                <circle cx={a} cy={b} r="2.5" fill="#45536e" />
              </g>
            ) : null,
          )}
        </svg>
        {mark && <span className="yourlocation" style={{ left: mark[0], top: mark[1] }} />}
      </div>
      {pins.map(({ item, x, y }) => (
        <button
          key={item.id}
          className={'pin ' + (item.id === active ? 'highlight' : '')}
          data-c={item.kind}
          style={{ left: x, top: y }}
          aria-label={(lang && item.es) || item.title}
          onMouseEnter={() => hover(item.id)}
          onMouseLeave={() => hover('')}
          onFocus={() => hover(item.id)}
          onBlur={() => hover('')}
          onClick={() => open(item)}
        >
          <span className="dot">
            <KindIcon kind={item.kind} size={19} />
          </span>
          {active === item.id && (
            <span
              className={'pintip ' + (y < 78 ? 'low' : '')}
              style={{ left: clamp(x, 115, w - 115) - x + 20 }}
            >
              {(lang && item.es) || item.title}
            </span>
          )}
        </button>
      ))}
      {!pins.length && (
        <div className="mapnote">
          <MapPin />
          {t(
            data.length ? 'These services are by phone or online.' : 'No locations match your filters.',
            data.length
              ? 'Estos servicios son por teléfono o en línea.'
              : 'No hay lugares con estos filtros.',
          )}
        </div>
      )}
      <div className="maptools top">
        <button
          aria-label={big ? t('Exit full map', 'Cerrar mapa') : t('Expand map', 'Ampliar mapa')}
          title={big ? t('Exit full map', 'Cerrar') : t('Expand map', 'Ampliar mapa')}
          onClick={expand}
        >
          {big ? <Minimize /> : <Maximize />}
        </button>
      </div>
      <div className="maptools bottom">
        {(zoom !== 1 || delta[0] !== 0 || delta[1] !== 0) && (
          <button
            onClick={reset}
            title={t('Fit all pins', 'Mostrar todos')}
            aria-label={t('Fit all pins', 'Mostrar todos')}
          >
            <Scan />
          </button>
        )}
        <button
          onClick={() => {
            if (pos) {
              const [xx, yy] = xy(pos)
              if (xx > 0 && xx < 1 && yy > 0 && yy < 0.75) {
                D([xx - center[0], yy - center[1]])
              }
            }
            locate()
          }}
          className={pos ? 'located' : ''}
          disabled={busy}
          title={t('Sort by my location', 'Ordenar por ubicación')}
          aria-label={t('Sort by my location', 'Ordenar por ubicación')}
        >
          <LocateFixed />
        </button>
        <div>
          <button aria-label={t('Zoom in', 'Acercar')} onClick={() => change(1.35)}>
            <Plus />
          </button>
          <button
            aria-label={t('Zoom out', 'Alejar')}
            onClick={() => change(1 / 1.35)}
            disabled={total <= minW + 0.1}
          >
            <Minus />
          </button>
        </div>
      </div>
      <small className="attribution">
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          © OpenStreetMap
        </a>{' '}
        ·{' '}
        <a href="https://openfreemap.org" target="_blank" rel="noreferrer">
          OpenFreeMap
        </a>{' '}
        · US Census
      </small>
    </div>
  )
}

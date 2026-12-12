'use client'
import { useState, useEffect, useRef } from 'react'
import { RefreshCw, BookOpen, Globe2, Link2 } from 'lucide-react'
import type { Resource } from '../lib/resources'
type Result = {
  mode: string
  status: string
  at: string
  error?: string
  url: string
  partial?: boolean
  links: { url: string; title: string }[]
}
export default function Source({
  item,
  lang,
  session,
}: {
  item: Resource
  lang: number
  session: { current: string }
}) {
  const t = (a: string, b: string) => (lang ? b : a)
  const [waiting, spin] = useState(false),
    [data, set] = useState<Result | null>(null),
    [ready, connected] = useState(false)
  const [setup, show] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    fetch('/api/check')
      .then((r) => r.json())
      .then((x) => connected((x as { configured: boolean }).configured))
      .catch(() => {})
  }, [])
  const using = ready || !!session.current
  async function go(value = session.current) {
    spin(true)
    try {
      const r = await fetch('/api/check', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: item.id, key: value }),
      })
      const d = (await r.json()) as Result
      set(d)
      if (r.ok && d.mode === 'tavily') {
        session.current = value
        show(false)
      }
    } catch {
      set({ error: 'failed' } as Result)
    } finally {
      spin(false)
    }
  }
  return (
    <section className="sources">
      <h3>
        <BookOpen size={18} />
        {t('Sources & updates', 'Fuentes y cambios')}
      </h3>
      <div className="source-links">
        {[item.url, item.more].map(
          (url, i) =>
            url && (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                {i ? t('Additional source', 'Otra fuente') : new URL(url).hostname.replace(/^www\./, '')}
              </a>
            ),
        )}
      </div>
      <p>
        {t(
          'Guide reviewed Dec 12, 2026. A page check cannot confirm an opening, funding or eligibility.',
          'Guía revisada el 12 dic 2026. Una consulta no confirma cupos, fondos ni elegibilidad.',
        )}
      </p>
      <button className="textbtn" disabled={waiting} onClick={() => go()}>
        <RefreshCw size={16} className={waiting ? 'spin' : ''} />
        {waiting
          ? t('Checking sources…', 'Consultando…')
          : using
            ? t('Check with Tavily', 'Consultar con Tavily')
            : t('Check provider page', 'Comprobar página')}
      </button>
      {data && !waiting && (
        <div role="status" className="report">
          {data.error ? (
            data.error === 'auth' ? (
              t(
                'Tavily rejected this key. Check your key and try again.',
                'Tavily no aceptó la clave. Revísala e inténtalo otra vez.',
              )
            ) : data.error === 'quota' ? (
              t(
                'Tavily quota or rate limit reached. Use the links above.',
                'Se alcanzó el límite de Tavily. Usa los enlaces.',
              )
            ) : data.error === 'wait' ? (
              t('Please allow 30 seconds between checks.', 'Espera 30 segundos entre consultas.')
            ) : (
              t(
                'Could not contact the service. Check the sources directly.',
                'No se pudo consultar. Verifica las fuentes directamente.',
              )
            )
          ) : (
            <>
              <b>
                {data.mode === 'tavily' ? 'Tavily' : t('Direct check', 'Consulta directa')} ·{' '}
                {new Date(data.at).toLocaleTimeString(lang ? 'es-US' : 'en-US', {
                  timeZone: 'America/Chicago',
                  hour: 'numeric',
                  minute: '2-digit',
                })}{' '}
                CT
              </b>
              <p>
                {data.status === 'match'
                  ? t(
                      'The listed phone number appeared on the source page.',
                      'El teléfono figura en la página.',
                    )
                  : data.status === 'found'
                    ? t(
                        'The provider page responded. Check its current listings directly.',
                        'La página respondió. Consulta su información actual.',
                      )
                    : data.status === 'review'
                      ? t(
                          'We could not match the phone number. Check the source before calling.',
                          'No se pudo confirmar el teléfono. Consulta la fuente antes de llamar.',
                        )
                      : t(
                          'Page could not be checked. Use the source links above.',
                          'No se pudo comprobar la página. Usa los enlaces de arriba.',
                        )}
              </p>
              {data.status !== 'unavailable' && (
                <a href={data.url} target="_blank" rel="noreferrer">
                  {t('Open checked page', 'Abrir página consultada')}
                </a>
              )}
              {data.partial && (
                <p>
                  {t(
                    'Only part of the Tavily check succeeded.',
                    'Solo una parte de la búsqueda se completó.',
                  )}
                </p>
              )}
              {data.links?.length > 0 && (
                <>
                  <h4>{t('Related results from Tavily', 'Resultados de Tavily')}</h4>
                  {data.links.map((x) => (
                    <a key={x.url} href={x.url} target="_blank" rel="noreferrer">
                      {x.title}
                    </a>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      )}
      {!ready && (
        <div>
          <button
            className="quiet"
            onClick={() => {
              if (session.current) {
                session.current = ''
                set(null)
                show(false)
              } else show(!setup)
            }}
          >
            <Link2 size={15} />
            {session.current
              ? t('Disconnect Tavily', 'Desconectar Tavily')
              : t('Connect Tavily', 'Conectar Tavily')}
          </button>
        </div>
      )}
      {setup && (
        <form
          className="keybox"
          onSubmit={(e) => {
            e.preventDefault()
            go(input.current!.value.trim())
          }}
        >
          <p>
            {t(
              'Search and extract provider updates with your own Tavily credits. This tab holds the key in memory until refresh or disconnect. The server forwards it only to Tavily. Searches use public program details.',
              'Busca y extrae cambios con tus créditos de Tavily. La clave queda en memoria hasta recargar o desconectar. El servidor solo la reenvía a Tavily. Se usan datos públicos del programa.',
            )}
          </p>
          <a target="_blank" rel="noreferrer" href="https://app.tavily.com/">
            {t('Get a Tavily key', 'Obtener clave de Tavily')}
          </a>
          <input
            aria-label="Tavily API key"
            ref={input}
            type="password"
            required
            placeholder="tvly-…"
            autoComplete="off"
            maxLength={205}
          />
          <button className="solid" disabled={waiting}>
            <Globe2 size={17} />
            {t('Connect & check', 'Conectar y consultar')}
          </button>
        </form>
      )}
    </section>
  )
}

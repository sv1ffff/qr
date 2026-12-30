import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import type { Lang, Theme } from './store-types'
import { fmtInt, strings, type T } from './i18n'

type Mode = 'text' | 'wifi'
type Ec = 'L' | 'M' | 'Q' | 'H'
type Preset = 'ink' | 'invert' | 'accent'

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [theme, setTheme] = useState<Theme>(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  )
  const [mode, setMode] = useState<Mode>('text')
  const [text, setText] = useState('https://saiff.cyou')
  const [ssid, setSsid] = useState('')
  const [pass, setPass] = useState('')
  const [security, setSecurity] = useState<'WPA' | 'WEP' | 'nopass'>('WPA')
  const [hidden, setHidden] = useState(false)
  const [size, setSize] = useState(512)
  const [margin, setMargin] = useState(2)
  const [ec, setEc] = useState<Ec>('M')
  const [preset, setPreset] = useState<Preset>('ink')
  const [png, setPng] = useState('')
  const [svg, setSvg] = useState('')
  const [failed, setFailed] = useState(false)
  const [copied, setCopied] = useState(false)

  const t: T = (k) => strings[lang][k] ?? k

  useEffect(() => {
    const el = document.documentElement
    el.dataset.theme = theme
    el.lang = lang
    el.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#121110' : '#F4F0E8')
  }, [theme, lang])

  const colors = useMemo(() => {
    const ink = theme === 'dark' ? '#f2ede2' : '#181610'
    const paper = theme === 'dark' ? '#121110' : '#f4f0e8'
    const accent = theme === 'dark' ? '#e4674a' : '#b4402a'
    if (preset === 'invert') return { dark: paper, light: ink }
    if (preset === 'accent') return { dark: accent, light: paper }
    return { dark: ink, light: paper }
  }, [preset, theme])

  const escapeWifi = (value: string) => value.replace(/([\\;,:"])/g, '\\$1')

  const payload = useMemo(() => {
    if (mode === 'wifi') {
      if (!ssid.trim()) return ''
      return `WIFI:T:${security};S:${escapeWifi(ssid)};P:${escapeWifi(pass)};${hidden ? 'H:true;' : ''};`
    }
    return text.trim()
  }, [mode, text, ssid, pass, security, hidden])

  useEffect(() => {
    let alive = true
    setCopied(false)
    if (!payload) {
      setPng('')
      setSvg('')
      setFailed(false)
      return
    }
    const options = { width: size, margin, errorCorrectionLevel: ec, color: colors } as const
    QRCode.toDataURL(payload, options)
      .then((url) => {
        if (!alive) return
        setPng(url)
        setFailed(false)
      })
      .catch(() => alive && setFailed(true))
    QRCode.toString(payload, { ...options, type: 'svg' })
      .then((out) => alive && setSvg(out))
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [payload, size, margin, ec, colors])

  const downloadSvg = () => {
    if (!svg) return
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'qr.svg'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  }

  const copyImage = async () => {
    if (!png) return
    try {
      const blob = await (await fetch(png)).blob()
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const field =
    'w-full border-b bg-transparent py-2 text-[14px] outline-none transition-colors focus:border-[var(--ink)]'
  const label = 'text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]'
  const seg = 'tap rounded-full border px-3 py-1 text-[11.5px]'

  return (
    <div className="relative z-10 flex min-h-full flex-col">
      <div className="mx-auto w-full max-w-[1060px] flex-1 px-6 pb-14 pt-7 md:px-10 md:pt-10">
        <header className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="display text-[30px] leading-none md:text-[34px]">qr</span>
            <span className="inline-block h-[6px] w-[6px] rounded-full" style={{ background: 'var(--accent)' }} aria-hidden="true" />
            <span className="hidden text-[10px] uppercase tracking-[0.16em] text-[var(--muted)] sm:block">{t('tagline')}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="tap rounded-full border border-[var(--line)] px-3 py-1.5 text-[11px] tracking-[0.1em] hover:bg-[var(--paper-2)]"
              aria-label={lang === 'en' ? 'التبديل للعربية' : 'Switch to English'}
            >
              {lang === 'en' ? 'ع' : 'EN'}
            </button>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="tap rounded-full border border-[var(--line)] px-3 py-1.5 text-[11px] tracking-[0.1em] hover:bg-[var(--paper-2)]"
              aria-label={theme === 'dark' ? t('light') : t('dark')}
            >
              {theme === 'dark' ? t('light') : t('dark')}
            </button>
          </div>
        </header>

        <main className="mt-10 grid gap-10 md:mt-14 md:grid-cols-[minmax(0,1fr)_320px] md:gap-14">
          <section className="rise flex flex-col items-center justify-center border p-6 md:p-10" style={{ borderColor: 'var(--line)', background: 'var(--paper-2)' }}>
            <div className="grid w-full max-w-[380px] place-items-center">
              {png ? (
                <img
                  src={png}
                  alt={payload}
                  className="w-full"
                  style={{ imageRendering: 'pixelated' }}
                />
              ) : (
                <div className="grid aspect-square w-full place-items-center border border-dashed px-6 text-center text-[12.5px] leading-relaxed text-[var(--muted)]" style={{ borderColor: 'var(--line)' }}>
                  {failed ? t('too_long') : t('empty')}
                </div>
              )}
            </div>

            <p className="mt-6 max-w-full truncate text-center text-[11px] text-[var(--muted)]" title={payload}>
              <span dir="ltr">{payload || '—'}</span>
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
              <a
                href={png || undefined}
                download={`qr-${size}.png`}
                className="tap rounded-full px-8 py-3.5 text-[11.5px] uppercase tracking-[0.18em]"
                style={{ background: 'var(--ink)', color: 'var(--paper)', opacity: png ? 1 : 0.4, pointerEvents: png ? 'auto' : 'none' }}
              >
                {t('download_png')}
              </a>
              <button
                onClick={downloadSvg}
                disabled={!svg}
                className="tap text-[11.5px] uppercase tracking-[0.18em] text-[var(--muted)] hover:text-[var(--ink)] disabled:opacity-40"
              >
                {t('download_svg')}
              </button>
              <button
                onClick={() => void copyImage()}
                disabled={!png}
                className="tap text-[11.5px] uppercase tracking-[0.18em] text-[var(--muted)] hover:text-[var(--ink)] disabled:opacity-40"
              >
                {copied ? t('copied') : t('copy')}
              </button>
            </div>
            <p className="mt-5 text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">{t('scan_hint')}</p>
          </section>

          <aside className="md:border-s md:border-[var(--line)] md:ps-10">
            <div className="flex items-center gap-6">
              {(['text', 'wifi'] as Mode[]).map((m) => {
                const on = mode === m
                return (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    aria-pressed={on}
                    className="tap relative pb-2 text-[10.5px] uppercase tracking-[0.18em]"
                    style={{ color: on ? 'var(--ink)' : 'var(--muted)' }}
                  >
                    {t(m === 'text' ? 'mode_link' : 'mode_wifi')}
                    <span className="absolute inset-x-0 bottom-0 h-px" style={{ background: on ? 'var(--accent)' : 'transparent' }} />
                  </button>
                )
              })}
            </div>

            <div className="mt-6 space-y-5">
              {mode === 'text' ? (
                <div>
                  <label className={label} htmlFor="qr-text">
                    {t('text_label')}
                  </label>
                  <textarea
                    id="qr-text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={t('text_placeholder')}
                    rows={3}
                    className={`${field} resize-none`}
                    style={{ borderColor: 'var(--line)' }}
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className={label} htmlFor="qr-ssid">
                      {t('ssid')}
                    </label>
                    <input
                      id="qr-ssid"
                      value={ssid}
                      onChange={(e) => setSsid(e.target.value)}
                      className={field}
                      style={{ borderColor: 'var(--line)' }}
                    />
                  </div>
                  <div>
                    <label className={label} htmlFor="qr-pass">
                      {t('password')}
                    </label>
                    <input
                      id="qr-pass"
                      value={pass}
                      onChange={(e) => setPass(e.target.value)}
                      disabled={security === 'nopass'}
                      className={`${field} disabled:opacity-40`}
                      style={{ borderColor: 'var(--line)' }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px]">{t('security')}</span>
                    <span className="flex gap-1">
                      {(['WPA', 'WEP', 'nopass'] as const).map((v) => (
                        <button
                          key={v}
                          onClick={() => setSecurity(v)}
                          aria-pressed={security === v}
                          className={seg}
                          style={{
                            borderColor: security === v ? 'var(--ink)' : 'var(--line)',
                            background: security === v ? 'var(--ink)' : 'transparent',
                            color: security === v ? 'var(--paper)' : 'var(--muted)'
                          }}
                        >
                          {v === 'nopass' ? t('none') : v}
                        </button>
                      ))}
                    </span>
                  </div>
                  <label className="flex items-center gap-2 text-[12.5px]">
                    <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
                    {t('hidden')}
                  </label>
                  <p className="text-[11.5px] leading-relaxed text-[var(--muted)]">{t('wifi_hint')}</p>
                </>
              )}

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px]">{t('size')}</span>
                  <span className="text-[11px] tabular-nums text-[var(--muted)]">
                    {fmtInt(lang, size)} × {fmtInt(lang, size)}
                  </span>
                </div>
                <input
                  type="range"
                  min={256}
                  max={1024}
                  step={64}
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="mt-2 w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px]">{t('margin')}</span>
                  <span className="text-[11px] tabular-nums text-[var(--muted)]">{fmtInt(lang, margin)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={6}
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="mt-2 w-full"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[12.5px]">{t('error')}</span>
                <span className="flex gap-1">
                  {(['L', 'M', 'Q', 'H'] as Ec[]).map((v) => (
                    <button
                      key={v}
                      onClick={() => setEc(v)}
                      aria-pressed={ec === v}
                      className={seg}
                      style={{
                        borderColor: ec === v ? 'var(--ink)' : 'var(--line)',
                        background: ec === v ? 'var(--ink)' : 'transparent',
                        color: ec === v ? 'var(--paper)' : 'var(--muted)'
                      }}
                    >
                      {v}
                    </button>
                  ))}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[12.5px]">{t('colors')}</span>
                <span className="flex gap-1">
                  {(['ink', 'invert', 'accent'] as Preset[]).map((v) => (
                    <button
                      key={v}
                      onClick={() => setPreset(v)}
                      aria-pressed={preset === v}
                      className={seg}
                      style={{
                        borderColor: preset === v ? 'var(--ink)' : 'var(--line)',
                        background: preset === v ? 'var(--ink)' : 'transparent',
                        color: preset === v ? 'var(--paper)' : 'var(--muted)'
                      }}
                    >
                      {t(`preset_${v}`)}
                    </button>
                  ))}
                </span>
              </div>
            </div>
          </aside>
        </main>

        <footer className="mt-16 flex items-center justify-between gap-4 border-t border-[var(--line)] pt-5 text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]">
          <span>{t('local_note')}</span>
          <span className="hidden sm:block">qr · saiff.cyou</span>
        </footer>
        <div
          dir="ltr"
          className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]"
        >
          <a href="https://saiff.cyou" target="_blank" rel="noopener noreferrer" className="hover:opacity-80">
            Developed by Saif Fikry
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://instagram.com/ostrevon"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Powered by Ostrevon"
            className="inline-flex items-center gap-1.5 hover:opacity-80"
          >
            <span>Powered by</span>
            <span
              aria-hidden="true"
              className="inline-block h-[11px] w-[70px]"
              style={{
                backgroundColor: 'currentColor',
                WebkitMaskImage: 'url(/ostrevon-wordmark.svg)',
                maskImage: 'url(/ostrevon-wordmark.svg)',
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
                maskPosition: 'center',
                WebkitMaskSize: 'contain',
                maskSize: 'contain'
              }}
            />
          </a>
        </div>
      </div>
    </div>
  )
}

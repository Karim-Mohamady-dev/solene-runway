import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Hand, Minus, Plus, ShoppingBag, X } from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type Look = {
  id: number
  key: string
  price: number
  main: string
  secondary: string
  variant: 'coat' | 'dress' | 'suit' | 'skirt'
}

const LOOKS: Look[] = [
  { id: 1, key: 'look1', price: 525, main: '#F2C230', secondary: '#FFF3C4', variant: 'coat' },
  { id: 2, key: 'look2', price: 480, main: '#A8C8E8', secondary: '#EAF3FC', variant: 'dress' },
  { id: 3, key: 'look3', price: 610, main: '#EFE3C0', secondary: '#FFFFFF', variant: 'suit' },
  { id: 4, key: 'look4', price: 560, main: '#C96F4A', secondary: '#F6D9C8', variant: 'dress' },
  { id: 5, key: 'look5', price: 495, main: '#9DB89A', secondary: '#EAF2E8', variant: 'skirt' },
  { id: 6, key: 'look6', price: 640, main: '#23232B', secondary: '#FAF6EF', variant: 'suit' },
]

const SIZES = ['XS', 'S', 'M', 'L', 'XL']
const BAG_KEY = 'solene-runway-bag'
const LANG_KEY = 'solene-runway-lang'

function loadBag(): Record<number, number> {
  try {
    const raw = localStorage.getItem(BAG_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, number>
    const out: Record<number, number> = {}
    for (const [k, v] of Object.entries(parsed)) {
      const n = Number(v)
      if (Number.isFinite(n) && n > 0) out[Number(k)] = Math.min(9, Math.floor(n))
    }
    return out
  } catch {
    return {}
  }
}

function ModelFigure({ look, large = false }: { look: Look; large?: boolean }) {
  const skin = '#E9BE96'
  const hair = '#2B2118'
  const ink = '#141414'
  return (
    <svg
      viewBox="0 0 120 260"
      className={large ? 'h-72 w-auto' : 'h-44 w-auto sm:h-52'}
      role="img"
      aria-label={look.key}
    >
      {/* hair + head */}
      <circle cx="60" cy="26" r="15" fill={hair} />
      <circle cx="60" cy="30" r="12" fill={skin} />
      <path d="M48 26 Q60 10 72 26 Q60 20 48 26Z" fill={hair} />
      {/* neck */}
      <rect x="56" y="42" width="8" height="10" fill={skin} />
      {/* arms */}
      <path d="M46 58 L36 108" stroke={skin} strokeWidth="7" strokeLinecap="round" />
      <path d="M74 58 L84 108" stroke={skin} strokeWidth="7" strokeLinecap="round" />
      {look.variant === 'coat' && (
        <>
          <path d="M44 54 L76 54 L84 158 L36 158 Z" fill={look.main} stroke={ink} strokeWidth="1.5" />
          <path d="M60 54 L60 158" stroke={ink} strokeWidth="1" opacity="0.35" />
          <path d="M44 54 L60 72 L76 54" fill={look.secondary} stroke={ink} strokeWidth="1" />
          <rect x="46" y="158" width="10" height="52" fill={ink} />
          <rect x="64" y="158" width="10" height="52" fill={ink} />
          <ellipse cx="60" cy="20" rx="22" ry="6" fill={look.secondary} stroke={ink} strokeWidth="1.5" />
        </>
      )}
      {look.variant === 'dress' && (
        <>
          <path d="M45 54 L75 54 L70 96 L88 168 L32 168 L50 96 Z" fill={look.main} stroke={ink} strokeWidth="1.5" />
          <path d="M50 96 L70 96" stroke={ink} strokeWidth="1" opacity="0.4" />
          <rect x="48" y="168" width="8" height="42" fill={skin} />
          <rect x="64" y="168" width="8" height="42" fill={skin} />
          <path d="M44 210 L58 210 L58 216 L42 216 Z" fill={ink} />
          <path d="M62 210 L76 210 L78 216 L62 216 Z" fill={ink} />
        </>
      )}
      {look.variant === 'suit' && (
        <>
          <path d="M44 54 L76 54 L78 112 L42 112 Z" fill={look.main} stroke={ink} strokeWidth="1.5" />
          <path d="M60 54 L60 112" stroke={look.secondary} strokeWidth="5" />
          <rect x="44" y="112" width="14" height="98" fill={look.id === 6 ? look.main : '#FFFFFF'} stroke={ink} strokeWidth="1" />
          <rect x="62" y="112" width="14" height="98" fill={look.id === 6 ? look.main : '#FFFFFF'} stroke={ink} strokeWidth="1" />
          <path d="M40 210 L60 210 L60 216 L38 216 Z" fill={ink} />
          <path d="M60 210 L80 210 L82 216 L60 216 Z" fill={ink} />
        </>
      )}
      {look.variant === 'skirt' && (
        <>
          <path d="M45 54 L75 54 L74 100 L46 100 Z" fill={look.main} stroke={ink} strokeWidth="1.5" />
          <path d="M46 100 L74 100 L86 168 L34 168 Z" fill={look.secondary} stroke={ink} strokeWidth="1.5" />
          <rect x="48" y="168" width="8" height="42" fill={skin} />
          <rect x="64" y="168" width="8" height="42" fill={skin} />
          <path d="M44 210 L58 210 L58 216 L42 216 Z" fill={ink} />
          <path d="M62 210 L76 210 L78 216 L62 216 Z" fill={ink} />
        </>
      )}
    </svg>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [progress, setProgress] = useState(0)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [bag, setBag] = useState<Record<number, number>>(() => loadBag())
  const [bagOpen, setBagOpen] = useState(false)
  const [size, setSize] = useState('M')
  const [addedId, setAddedId] = useState<number | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [newsEmail, setNewsEmail] = useState('')
  const [newsMsg, setNewsMsg] = useState('')
  const [newsOk, setNewsOk] = useState(false)
  const [custName, setCustName] = useState('')
  const [custEmail, setCustEmail] = useState('')
  const [custAddress, setCustAddress] = useState('')
  const [checkoutError, setCheckoutError] = useState('')
  const [orderNumber, setOrderNumber] = useState('')
  const trackRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ startX: number; startProgress: number; moved: boolean } | null>(null)

  const activeIndex = Math.round(progress * (LOOKS.length - 1))
  const activeLook = LOOKS[activeIndex]
  const selectedLook = LOOKS.find((l) => l.id === selectedId) ?? null

  const bagCount = useMemo(() => Object.values(bag).reduce((a, b) => a + b, 0), [bag])
  const subtotal = useMemo(
    () => LOOKS.reduce((sum, l) => sum + (bag[l.id] ?? 0) * l.price, 0),
    [bag],
  )

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // ignore
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag))
    } catch {
      // ignore
    }
  }, [bag])

  useEffect(() => {
    if (!addedId) return
    const id = window.setTimeout(() => setAddedId(null), 2200)
    return () => window.clearTimeout(id)
  }, [addedId])

  const clampProgress = (v: number) => Math.max(0, Math.min(1, v))
  const goToIndex = (i: number) =>
    setProgress(clampProgress(i / (LOOKS.length - 1)))

  const addToBag = (id: number) => {
    setBag((prev) => ({ ...prev, [id]: Math.min(9, (prev[id] ?? 0) + 1) }))
    setAddedId(id)
  }
  const setQty = (id: number, qty: number) => {
    setBag((prev) => {
      const next = { ...prev }
      if (qty <= 0) delete next[id]
      else next[id] = Math.min(9, qty)
      return next
    })
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { startX: e.clientX, startProgress: progress, moved: false }
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d) return
    const width = trackRef.current?.clientWidth ?? 600
    const delta = (e.clientX - d.startX) / width
    if (Math.abs(e.clientX - d.startX) > 6) d.moved = true
    // Dragging left walks forward down the runway.
    setProgress(clampProgress(d.startProgress - delta * 1.4))
  }
  const onPointerUp = () => {
    dragRef.current = null
  }
  const onModelClick = (id: number) => {
    if (dragRef.current?.moved) return
    setSize('M')
    setSelectedId(id)
  }

  const submitNewsletter = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsEmail.trim())) {
      setNewsOk(false)
      setNewsMsg(t('footer.invalid'))
      return
    }
    setNewsOk(true)
    setNewsMsg(t('footer.success'))
    setNewsEmail('')
  }

  const placeOrder = () => {
    if (!custName.trim()) {
      setCheckoutError(t('bag.nameRequired'))
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(custEmail.trim())) {
      setCheckoutError(t('bag.emailInvalid'))
      return
    }
    if (!custAddress.trim()) {
      setCheckoutError(t('bag.addressRequired'))
      return
    }
    setCheckoutError('')
    setOrderNumber(`SL-${Date.now().toString().slice(-6)}`)
    setBag({})
  }

  const title2 = t('hero.title2')

  return (
    <div className="min-h-screen bg-[#faf6ef] text-[#141414]">
      {/* Demo banner */}
      <div className="bg-[#141414] px-4 py-2 text-center text-xs font-semibold tracking-wide text-[#faf6ef]">
        {t('app.demo')}
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-black/10 bg-[#faf6ef]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#runway" className="font-display text-2xl font-bold tracking-[0.18em]">
            {t('app.name')}
          </a>
          <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
            <a href="#runway" className="hover:underline">{t('nav.runway')}</a>
            <a href="#lookbook" className="hover:underline">{t('nav.lookbook')}</a>
            <a href="#about" className="hover:underline">{t('nav.about')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="rounded-full border border-black/20 px-3 py-1.5 text-sm font-bold"
              aria-label="Switch language"
            >
              {lang === 'en' ? 'العربية' : 'EN'}
            </button>
            <button
              onClick={() => setBagOpen(true)}
              className="relative flex items-center gap-2 rounded-full bg-[#141414] px-4 py-2 text-sm font-bold text-white"
              aria-label={t('nav.bag')}
            >
              <ShoppingBag size={18} weight="bold" />
              <span className="hidden sm:inline">{t('nav.bag')}</span>
              {bagCount > 0 && (
                <span className="absolute -top-2 -end-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#F2C230] text-xs font-extrabold text-black">
                  {bagCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-full border border-black/20 px-3 py-1.5 text-sm font-bold md:hidden"
            >
              {t('nav.menu')}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="flex flex-col gap-2 border-t border-black/10 px-4 py-3 text-sm font-semibold md:hidden">
            <a href="#runway" onClick={() => setMenuOpen(false)}>{t('nav.runway')}</a>
            <a href="#lookbook" onClick={() => setMenuOpen(false)}>{t('nav.lookbook')}</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>{t('nav.about')}</a>
          </nav>
        )}
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-6 text-center sm:pt-16">
        <p className="text-xs font-bold tracking-[0.25em] text-black/60 uppercase">{t('hero.eyebrow')}</p>
        <h1 className="font-display mt-4 text-6xl leading-none font-semibold sm:text-7xl">
          {t('hero.title1')}
          {title2 ? (
            <>
              <br />
              <span className="italic">{title2}</span>
            </>
          ) : null}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-black/70">{t('hero.subtitle')}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a href="#runway" className="rounded-full bg-[#141414] px-6 py-3 text-sm font-bold text-white">
            {t('hero.ctaShop')}
          </a>
          <a href="#lookbook" className="rounded-full border border-black/25 px-6 py-3 text-sm font-bold">
            {t('hero.ctaLookbook')}
          </a>
        </div>
        <p className="mt-5 flex items-center justify-center gap-2 text-sm font-semibold text-black/60">
          <Hand size={18} /> {t('hero.hint')} · {t('hero.note')}
        </p>
      </section>

      {/* Runway */}
      <section id="runway" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">{t('runway.title')}</h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-black/65">{t('runway.subtitle')}</p>
          </div>
          <p className="rounded-full border border-black/15 bg-white px-4 py-2 text-sm font-bold">
            {t('runway.lookOf')} {activeIndex + 1} {t('runway.of')} {LOOKS.length} — {t(`looks.${activeLook.key}.name`)}
          </p>
        </div>

        <div
          ref={trackRef}
          className="runway-track relative mt-6 h-[340px] touch-pan-y overflow-hidden rounded-3xl border border-black/10 bg-white select-none sm:h-[380px]"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onWheel={(e) => setProgress((p) => clampProgress(p + e.deltaY * 0.0006))}
          role="slider"
          aria-label={t('runway.title')}
          aria-valuenow={activeIndex + 1}
          aria-valuemin={1}
          aria-valuemax={LOOKS.length}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') goToIndex(activeIndex + 1)
            if (e.key === 'ArrowLeft') goToIndex(activeIndex - 1)
          }}
        >
          {/* backdrop: audience + runway floor */}
          <div className="absolute inset-x-0 top-0 flex justify-between px-6 pt-4 text-[10px] font-bold tracking-[0.3em] text-black/35">
            <span>SOLÈNE · RESORT 2027</span>
            <span>{t('runway.tapHint')}</span>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-20 bg-[#efe7d8]" />
          <div className="absolute inset-x-0 bottom-20 h-px bg-black/20" />
          <div className="absolute bottom-0 left-1/2 h-20 w-px -translate-x-1/2 bg-black/25" />
          {/* models */}
          {LOOKS.map((look, i) => {
            const offset = i - progress * (LOOKS.length - 1)
            const scale = Math.max(0.42, 1 - Math.abs(offset) * 0.2)
            const opacity = Math.max(0.12, 1 - Math.abs(offset) * 0.32)
            const isActive = i === activeIndex
            return (
              <button
                key={look.id}
                onClick={() => onModelClick(look.id)}
                className="absolute bottom-6 left-1/2 flex flex-col items-center focus:outline-none"
                style={{
                  transform: `translateX(calc(-50% + ${offset * 150}px)) translateY(${(1 - scale) * 40}px) scale(${scale})`,
                  opacity,
                  zIndex: 100 - Math.round(Math.abs(offset) * 10),
                }}
                aria-label={`${t(`looks.${look.key}.name`)} — $${look.price}`}
              >
                <span
                  className={`rounded-2xl px-2 py-1 transition ${isActive ? 'bg-[#141414] text-white' : 'bg-white/80 text-black/60'}`}
                  style={{ boxShadow: isActive ? '0 8px 24px rgba(0,0,0,0.18)' : undefined }}
                >
                  <ModelFigure look={look} />
                </span>
                <span className="mt-1 rounded-full bg-white px-3 py-1 text-xs font-bold whitespace-nowrap shadow">
                  {t(`looks.${look.key}.name`)} · ${look.price}
                </span>
              </button>
            )
          })}
        </div>

        {/* progress + controls */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            onClick={() => goToIndex(activeIndex - 1)}
            disabled={activeIndex === 0}
            className="flex items-center justify-center gap-2 rounded-full border border-black/20 px-4 py-2 text-sm font-bold disabled:opacity-40"
          >
            <ArrowLeft size={16} /> {t('runway.prev')}
          </button>
          <div className="flex-1">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progress * 100)}
              onChange={(e) => setProgress(Number(e.target.value) / 100)}
              className="w-full accent-black"
              aria-label={t('runway.dragHint')}
            />
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/10">
              <div className="h-full bg-[#141414] transition-all" style={{ width: `${progress * 100}%` }} />
            </div>
            <p className="mt-2 text-center text-xs font-semibold text-black/55">
              <Hand size={14} className="inline" /> {t('runway.dragHint')}
            </p>
          </div>
          <button
            onClick={() => goToIndex(activeIndex + 1)}
            disabled={activeIndex === LOOKS.length - 1}
            className="flex items-center justify-center gap-2 rounded-full border border-black/20 px-4 py-2 text-sm font-bold disabled:opacity-40"
          >
            {t('runway.next')} <ArrowRight size={16} />
          </button>
        </div>

        {/* active look strip */}
        <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-3xl border border-black/10 bg-white p-5 sm:flex-row">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl" style={{ background: activeLook.main }}>
              <span className="font-display text-xl font-bold">{activeIndex + 1}</span>
            </span>
            <div>
              <p className="font-display text-2xl font-semibold">{t(`looks.${activeLook.key}.name`)}</p>
              <p className="text-sm text-black/60">
                {t(`looks.${activeLook.key}.colour`)} · {t(`looks.${activeLook.key}.desc`)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-extrabold">${activeLook.price}</span>
            <button
              onClick={() => {
                setSize('M')
                setSelectedId(activeLook.id)
              }}
              className="rounded-full bg-[#141414] px-5 py-3 text-sm font-bold text-white"
            >
              {t('runway.shopThisLook')}
            </button>
            <button onClick={() => setProgress(0)} className="rounded-full border border-black/20 px-4 py-3 text-sm font-bold">
              {t('runway.reset')}
            </button>
          </div>
        </div>
        {addedId !== null && (
          <p className="mt-3 flex items-center justify-center gap-2 text-sm font-bold text-green-700">
            <Check size={16} weight="bold" /> {t('detail.added')} — {t(`looks.${LOOKS.find((l) => l.id === addedId)?.key ?? 'look1'}.name`)}
          </p>
        )}
      </section>

      {/* Lookbook */}
      <section id="lookbook" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">{t('lookbook.title')}</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-black/65">{t('lookbook.subtitle')}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LOOKS.map((look, i) => (
            <article key={look.id} className="overflow-hidden rounded-3xl border border-black/10 bg-white">
              <button
                onClick={() => {
                  setSize('M')
                  setSelectedId(look.id)
                }}
                className="flex w-full flex-col items-center px-4 pt-6 pb-2 text-center"
                style={{ background: `linear-gradient(180deg, ${look.secondary}, #ffffff)` }}
                aria-label={`${t('lookbook.viewLook')}: ${t(`looks.${look.key}.name`)}`}
              >
                <span className="text-xs font-bold tracking-[0.25em] text-black/45">LOOK {String(i + 1).padStart(2, '0')}</span>
                <ModelFigure look={look} />
              </button>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl font-semibold">{t(`looks.${look.key}.name`)}</h3>
                    <p className="mt-1 text-sm text-black/60">{t(`looks.${look.key}.colour`)}</p>
                    <p className="mt-2 text-sm leading-relaxed text-black/70">{t(`looks.${look.key}.desc`)}</p>
                  </div>
                  <span className="text-lg font-extrabold whitespace-nowrap">${look.price}</span>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => {
                      setSize('M')
                      setSelectedId(look.id)
                    }}
                    className="flex-1 rounded-full border border-black/20 px-4 py-2.5 text-sm font-bold"
                  >
                    {t('lookbook.viewLook')}
                  </button>
                  <button
                    onClick={() => addToBag(look.id)}
                    className="flex-1 rounded-full bg-[#141414] px-4 py-2.5 text-sm font-bold text-white"
                  >
                    {addedId === look.id ? t('lookbook.added') : t('lookbook.addLook')}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* About / how it works */}
      <section id="about" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">{t('about.title')}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-black/70">{t('about.text1')}</p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-black/70">{t('about.text2')}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { title: t('about.step1Title'), text: t('about.step1Text') },
            { title: t('about.step2Title'), text: t('about.step2Text') },
            { title: t('about.step3Title'), text: t('about.step3Text') },
          ].map((s) => (
            <div key={s.title} className="rounded-3xl border border-black/10 bg-white p-5">
              <h3 className="font-display text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/65">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-8 border-t border-black/10 bg-[#141414] text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
          <div>
            <p className="font-display text-2xl font-bold tracking-[0.18em]">{t('app.name')}</p>
            <p className="mt-2 text-sm text-white/65">{t('app.tagline')}</p>
            <p className="mt-4 text-xs text-white/45">{t('footer.demoNote')}</p>
          </div>
          <div>
            <h3 className="font-display text-xl font-semibold">{t('footer.newsletter')}</h3>
            <p className="mt-2 text-sm text-white/65">{t('footer.newsletterText')}</p>
            <div className="mt-4 flex gap-2">
              <input
                type="email"
                value={newsEmail}
                onChange={(e) => setNewsEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submitNewsletter()}
                placeholder={t('footer.placeholder')}
                className="min-w-0 flex-1 rounded-full border border-white/25 bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-white/40"
                aria-label={t('footer.placeholder')}
              />
              <button onClick={submitNewsletter} className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black">
                {t('footer.subscribe')}
              </button>
            </div>
            {newsMsg && <p className={`mt-2 text-sm font-semibold ${newsOk ? 'text-green-300' : 'text-amber-300'}`}>{newsMsg}</p>}
          </div>
          <div className="text-sm">
            <p className="font-bold">{t('footer.shop')}</p>
            <a href="#lookbook" className="mt-2 block text-white/65 hover:text-white">{t('lookbook.title')}</a>
            <a href="#runway" className="mt-1 block text-white/65 hover:text-white">{t('runway.title')}</a>
            <p className="mt-5 font-bold">{t('footer.help')}</p>
            <p className="mt-2 text-white/65">{t('bag.demoNote')}</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-white/45">
          © {new Date().getFullYear()} {t('footer.rights')}
        </div>
      </footer>

      {/* Detail modal */}
      {selectedLook && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6" onClick={() => setSelectedId(null)}>
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-[#faf6ef] p-6 sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={t(`looks.${selectedLook.key}.name`)}
          >
            <div className="flex items-start justify-between">
              <p className="text-xs font-bold tracking-[0.25em] text-black/50 uppercase">{t('detail.shopTheLook')}</p>
              <button onClick={() => setSelectedId(null)} className="rounded-full border border-black/15 p-2" aria-label={t('detail.close')}>
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              <div className="flex flex-col items-center rounded-3xl bg-white p-4" style={{ background: `linear-gradient(180deg, ${selectedLook.secondary}, #ffffff)` }}>
                <ModelFigure look={selectedLook} large />
                <p className="mt-2 text-sm font-bold text-black/60">{t(`looks.${selectedLook.key}.colour`)}</p>
              </div>
              <div>
                <h3 className="font-display text-3xl font-semibold">{t(`looks.${selectedLook.key}.name`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-black/65">{t(`looks.${selectedLook.key}.desc`)}</p>
                <p className="mt-4 text-2xl font-extrabold">${selectedLook.price}</p>
                <h4 className="mt-5 text-sm font-bold">{t('detail.includes')} · {t('detail.pieces')}</h4>
                <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-black/70">
                  <li>{t(`looks.${selectedLook.key}.piece1`)}</li>
                  <li>{t(`looks.${selectedLook.key}.piece2`)}</li>
                  <li>{t(`looks.${selectedLook.key}.piece3`)}</li>
                </ul>
                <h4 className="mt-5 text-sm font-bold">{t('detail.sizeLabel')}</h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`rounded-full border px-4 py-2 text-sm font-bold ${size === s ? 'border-black bg-black text-white' : 'border-black/20 bg-white'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-black/50">{t('detail.sizeNote')}</p>
                <button
                  onClick={() => {
                    addToBag(selectedLook.id)
                    setSelectedId(null)
                    setBagOpen(true)
                  }}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#141414] px-5 py-3 text-sm font-bold text-white"
                >
                  <ShoppingBag size={18} /> {t('detail.addLook')} — ${selectedLook.price}
                </button>
                {addedId === selectedLook.id && (
                  <p className="mt-2 flex items-center justify-center gap-1 text-sm font-bold text-green-700">
                    <Check size={16} /> {t('detail.added')}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bag drawer */}
      {bagOpen && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setBagOpen(false)}>
          <aside
            className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-[#faf6ef] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={t('bag.title')}
          >
            <div className="flex items-center justify-between border-b border-black/10 p-5">
              <h3 className="font-display text-2xl font-semibold">
                {t('bag.title')} ({bagCount})
              </h3>
              <button onClick={() => setBagOpen(false)} className="rounded-full border border-black/15 p-2" aria-label={t('detail.close')}>
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {orderNumber ? (
                <div className="rounded-3xl border border-green-600/30 bg-green-50 p-5 text-center">
                  <Check size={32} weight="bold" className="mx-auto text-green-700" />
                  <h4 className="font-display mt-3 text-2xl font-semibold">{t('bag.orderPlaced')}</h4>
                  <p className="mt-2 text-sm text-black/65">
                    {t('bag.orderNumber')}: <strong>{orderNumber}</strong>
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-black/65">{t('bag.orderThanks')}</p>
                  <button
                    onClick={() => {
                      setOrderNumber('')
                      setBagOpen(false)
                    }}
                    className="mt-4 rounded-full bg-[#141414] px-5 py-2.5 text-sm font-bold text-white"
                  >
                    {t('bag.continueShopping')}
                  </button>
                </div>
              ) : bagCount === 0 ? (
                <div className="py-10 text-center">
                  <ShoppingBag size={40} className="mx-auto text-black/30" />
                  <p className="mt-4 text-sm leading-relaxed text-black/65">{t('bag.empty')}</p>
                  <button
                    onClick={() => setBagOpen(false)}
                    className="mt-4 rounded-full bg-[#141414] px-5 py-2.5 text-sm font-bold text-white"
                  >
                    {t('bag.emptyCta')}
                  </button>
                </div>
              ) : (
                <>
                  <ul className="space-y-4">
                    {LOOKS.filter((l) => bag[l.id]).map((look) => (
                      <li key={look.id} className="flex items-center gap-3 rounded-2xl border border-black/10 bg-white p-3">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl" style={{ background: look.main }}>
                          <span className="font-display text-lg font-bold">{look.id}</span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold">{t(`looks.${look.key}.name`)}</p>
                          <p className="text-sm text-black/60">${look.price}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <button onClick={() => setQty(look.id, (bag[look.id] ?? 1) - 1)} className="rounded-full border border-black/20 p-1.5" aria-label="Decrease quantity">
                              <Minus size={14} />
                            </button>
                            <span className="text-sm font-bold">
                              {t('bag.qty')}: {bag[look.id]}
                            </span>
                            <button onClick={() => setQty(look.id, (bag[look.id] ?? 1) + 1)} className="rounded-full border border-black/20 p-1.5" aria-label="Increase quantity">
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>
                        <div className="text-end">
                          <p className="text-sm font-extrabold">${look.price * (bag[look.id] ?? 0)}</p>
                          <button onClick={() => setQty(look.id, 0)} className="mt-1 text-xs font-bold text-red-600 underline">
                            {t('bag.remove')}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 rounded-2xl border border-black/10 bg-white p-4">
                    <div className="flex justify-between text-sm font-bold">
                      <span>{t('bag.subtotal')}</span>
                      <span>${subtotal}</span>
                    </div>
                    <div className="mt-1 flex justify-between text-sm font-bold">
                      <span>{t('bag.total')}</span>
                      <span>${subtotal}</span>
                    </div>
                    <p className="mt-2 text-xs text-black/50">{t('bag.demoNote')}</p>
                  </div>
                  <div className="mt-5 space-y-3">
                    <h4 className="font-bold">{t('bag.checkout')}</h4>
                    <input value={custName} onChange={(e) => setCustName(e.target.value)} placeholder={t('bag.name')} className="w-full rounded-full border border-black/20 bg-white px-4 py-2.5 text-sm" />
                    <input value={custEmail} onChange={(e) => setCustEmail(e.target.value)} placeholder={t('bag.email')} type="email" className="w-full rounded-full border border-black/20 bg-white px-4 py-2.5 text-sm" />
                    <input value={custAddress} onChange={(e) => setCustAddress(e.target.value)} placeholder={t('bag.address')} className="w-full rounded-full border border-black/20 bg-white px-4 py-2.5 text-sm" />
                    {checkoutError && <p className="text-sm font-bold text-red-600">{checkoutError}</p>}
                    <button onClick={placeOrder} className="w-full rounded-full bg-[#141414] px-5 py-3 text-sm font-bold text-white">
                      {t('bag.placeOrder')} — ${subtotal}
                    </button>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}

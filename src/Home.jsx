import { useEffect, useState } from 'react'
import { FiX, FiGlobe, FiArrowUpRight, FiExternalLink, FiMail, FiMaximize2 } from 'react-icons/fi'
import { FaTelegramPlane, FaGithub, FaInstagram, FaStar } from 'react-icons/fa'
import { sb, imgUrl, T } from './lib'

const SOCIALS = [
  { icon: FaTelegramPlane, label: 'Telegram', url: 'https://t.me/your_username' },
  { icon: FaGithub, label: 'GitHub', url: 'https://github.com/your_username' },
  { icon: FaInstagram, label: 'Instagram', url: 'https://instagram.com/your_username' },
  { icon: FiMail, label: 'Email', url: 'mailto:you@mail.com' },
]
const tilt = e => {
  const el = e.currentTarget, r = el.getBoundingClientRect()
  el.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 8}deg`)
  el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`)
}
const untilt = e => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg') }
const BANNER = 'HAPPY NEW YEAR 2027  ·  С НОВЫМ ГОДОМ  ·  YANGI YIL BILAN  ·  '.repeat(8)
const Letters = ({ text, from = 0 }) => [...text].map((c, i) => (
  <span key={i} style={{ animationDelay: `${(from + i) * 45}ms` }}>{c}</span>
))

export default function Home() {
  const [intro, setIntro] = useState(true)
  const [leaving, setLeaving] = useState(false)
  const [tab, setTab] = useState('works')
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'ru')
  const [projects, setProjects] = useState([])
  const [open, setOpen] = useState(null)
  const t = T[lang]

  useEffect(() => {
    sb.from('projects').select('*').order('created_at', { ascending: false }).then(({ data }) => setProjects(data || []))
  }, [])
  useEffect(() => localStorage.setItem('lang', lang), [lang])
  useEffect(() => {
    const m = e => { document.documentElement.style.setProperty('--mx', e.clientX + 'px'); document.documentElement.style.setProperty('--my', e.clientY + 'px') }
    addEventListener('pointermove', m); return () => removeEventListener('pointermove', m)
  }, [])
  const enter = () => { setLeaving(true); setTimeout(() => setIntro(false), 650) }

  if (intro) return (
    <div className={`intro ${leaving ? 'out' : ''}`} onClick={enter}>
      <h1 className="name">
        <span className="solid"><Letters text="UMID" /></span>
        <span className="outline"><Letters text="MAXMUDXODJAEV" from={4} /></span>
      </h1>
      <button className="enter" onClick={enter} aria-label={t.enter}><FiArrowUpRight /></button>
      <span className="hint">{t.enter}</span>
      <div className="marquee" aria-hidden="true"><div>{BANNER}</div></div>
    </div>
  )

  return (
    <div className="page">
      <header className="top">
        <span className="logo">maxmudxodjaev<b>.</b></span>
        <nav className="tabs">
          {['works', 'about'].map(k => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t[k]}</button>
          ))}
        </nav>
        <button className="lang" onClick={() => setLang(lang === 'ru' ? 'en' : 'ru')} aria-label={lang === 'ru' ? 'Switch to English' : 'Переключить на русский'}>
          <FiGlobe /><span>{lang.toUpperCase()}</span>
        </button>
      </header>

      {tab === 'works' ? (
        <main key="works">
          <h2 className="title">{t.works}<sup>{projects.length}</sup></h2>
          {!projects.length && <p className="muted">{t.empty}</p>}
          <div className="grid">
            {projects.map((p, i) => (
              <button key={p.id} className="card" style={{ '--i': i }} onMouseMove={tilt} onMouseLeave={untilt} onClick={() => setOpen(p)}>
                <div className="shot">{p.images?.[0] && <img src={imgUrl(p.images[0])} alt="" />}</div>
                <div className="meta">
                  <h3>{p[`title_${lang}`] || p.title_ru}</h3>
                  <FiArrowUpRight />
                </div>
                <div className="chips">{p.tech?.slice(0, 3).map(x => <span key={x}>{x}</span>)}</div>
              </button>
            ))}
          </div>
        </main>
      ) : (
        <main key="about" className="about">
          <h2 className="title">{t.about}</h2>
          <p>{t.aboutText}</p>
          <div className="socials">
            {SOCIALS.map(({ icon: I, label, url }) => (
              <a key={label} href={url} target="_blank" rel="noreferrer"><I /> {label}</a>
            ))}
          </div>
        </main>
      )}
      {open && <Project p={open} t={t} lang={lang} onClose={() => setOpen(null)} />}
    </div>
  )
}

function Project({ p, t, lang, onClose }) {
  const key = `rated_${p.id}`
  const [rated, setRated] = useState(!!localStorage.getItem(key))
  const [hover, setHover] = useState(0)
  const [zoom, setZoom] = useState(null)
  const imgs = p.images || []

  const rate = async n => {
    const { error } = await sb.from('ratings').insert({ project_id: p.id, stars: n })
    if (!error) { localStorage.setItem(key, n); setRated(true) }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <article className="modal" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="close"><FiX /></button>
        <div className="strip">
          {imgs.map((src, i) => (
            <button key={src} onClick={() => setZoom(src)} className="phone" style={{ '--i': i }}>
              <img src={imgUrl(src)} alt="" /><FiMaximize2 className="zoomi" />
            </button>
          ))}
        </div>
        <div className="info">
          <h2 className="title">{p[`title_${lang}`] || p.title_ru}</h2>
          <div className="links">
            {p.site_url && <a href={p.site_url} target="_blank" rel="noreferrer"><FiExternalLink /> {t.site}</a>}
            {p.bot_url && <a href={p.bot_url} target="_blank" rel="noreferrer"><FaTelegramPlane /> {t.bot}</a>}
          </div>
          <p className="desc">{p[`desc_${lang}`] || p.desc_ru}</p>
          <h4>{t.stack}</h4>
          <div className="chips">{p.tech?.map(x => <span key={x}>{x}</span>)}</div>
          <h4>{t.rate}</h4>
          {rated ? <p className="muted">{t.thanks}</p> : (
            <div className="stars" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} className={n <= hover ? 'lit' : ''} onMouseEnter={() => setHover(n)} onClick={() => rate(n)} aria-label={`${n}`}><FaStar /></button>
              ))}
            </div>
          )}
        </div>
      </article>
      {zoom && (
        <div className="lightbox" onClick={e => { e.stopPropagation(); setZoom(null) }}>
          <img src={imgUrl(zoom)} alt="" />
          <button className="close" aria-label="close"><FiX /></button>
        </div>
      )}
    </div>
  )
}

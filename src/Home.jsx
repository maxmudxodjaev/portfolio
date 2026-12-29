import { useEffect, useRef, useState } from 'react'
import { FiArrowUpRight, FiX, FiMail, FiGlobe } from 'react-icons/fi'
import { FaTelegramPlane, FaGithub, FaInstagram, FaStar } from 'react-icons/fa'
import { sb, imgUrl, T } from './lib'
import { CONTACTS } from './contacts'

const ICONS = { telegram: FaTelegramPlane, github: FaGithub, instagram: FaInstagram, email: FiMail }
const pad = n => String(n).padStart(2, '0')
const show = u => u.replace(/^mailto:|^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
const Chars = ({ s, k0 }) => [...s].map((c, i) => <span key={i} className="ch" style={{ '--k': k0 + i }}>{c}</span>)

function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(), [on, setOn] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.12 })
    io.observe(ref.current); return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`rev ${on ? 'in' : ''} ${className}`} style={{ '--d': `${delay}ms` }}>{children}</div>
}

export default function Home() {
  const [phase, setPhase] = useState('intro') // intro > cover > uncover > done
  const [tab, setTab] = useState('projects')
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'en')
  const [projects, setProjects] = useState([])
  const [zoom, setZoom] = useState(null)
  const t = T[lang]

  useEffect(() => { sb.from('projects').select('*').order('created_at', { ascending: false }).then(({ data }) => setProjects(data || [])) }, [])
  useEffect(() => { localStorage.setItem('lang', lang); document.documentElement.lang = lang }, [lang])
  useEffect(() => window.scrollTo(0, 0), [tab])

  const enter = () => {
    if (phase !== 'intro') return
    setPhase('cover')
    setTimeout(() => setPhase('uncover'), 800)
    setTimeout(() => setPhase('done'), 1800)
  }
  const inIntro = phase === 'intro' || phase === 'cover'

  return (
    <>
      {inIntro && (
        <section className={`intro ${phase === 'cover' ? 'leave' : ''}`}>
          <div className="i-mid">
            <h1 className="name" aria-label="Maxmudxodjaev Umid">
              <span className="l1"><span className="mask" aria-hidden="true"><Chars s="Maxmudxodjaev" k0={0} /></span></span>
              <span className="l2"><span className="mask" aria-hidden="true"><Chars s="Umid" k0={13} /></span></span>
            </h1>
            <p className="role">{t.role}</p>
            <button className="cta" onClick={enter}><span>{t.explore}</span><FiArrowUpRight /></button>
          </div>
        </section>
      )}

      {!inIntro && (
        <>
          <header className="nav">
            <button className="mark" onClick={() => setTab('projects')}><span className="full">Maxmudxodjaev</span><span className="short">M</span><b>.</b></button>
            <nav>
              {['projects', 'contacts'].map(k => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t[k]}</button>)}
            </nav>
            <button className="lang" onClick={() => setLang(lang === 'ru' ? 'en' : 'ru')} aria-label={lang === 'ru' ? 'Switch to English' : 'Переключить на русский'}>
              <FiGlobe /><span>{lang.toUpperCase()}</span>
            </button>
          </header>

          {tab === 'projects' ? (
            <main key="p" className="wrap sec">
              <p className="eyebrow">{t.work}</p>
              <h2 className="title">{t.projects}<sup>{pad(projects.length)}</sup></h2>
              {!projects.length && <p className="muted">{t.empty}</p>}
              {projects.map((p, i) => <Project key={p.id} p={p} i={i} total={projects.length} lang={lang} t={t} onZoom={setZoom} />)}
            </main>
          ) : (
            <main key="c" className="wrap sec contacts">
              <p className="eyebrow">{t.contacts}</p>
              <h2 className="title">{t.connect}</h2>
              <p className="sub">{t.sub}</p>
              <div className="crows">
                {CONTACTS.map((c, i) => {
                  const I = ICONS[c.id]
                  return (
                    <a key={c.id} className="crow" href={c.url} target="_blank" rel="noreferrer" style={{ '--i': i }}>
                      <I className="ci" /><span className="cl">{c.label}</span><span className="ch2">{show(c.url)}</span><FiArrowUpRight className="ca" />
                    </a>
                  )
                })}
              </div>
            </main>
          )}
        </>
      )}

      {zoom && <div className="lightbox" onClick={() => setZoom(null)}><img src={imgUrl(zoom)} alt="" /><button className="lbx" aria-label="close"><FiX /></button></div>}
      {(phase === 'cover' || phase === 'uncover') && <div className={`curtain ${phase}`} />}
    </>
  )
}

function Project({ p, i, total, lang, t, onZoom }) {
  const imgs = (p.images || []).slice(0, 3)
  const title = p[`title_${lang}`] || p.title_ru || p.title_en
  const desc = p[`desc_${lang}`] || p.desc_ru || p.desc_en
  return (
    <Reveal className={`proj ${i % 2 ? 'flip' : ''}`}>
      <div className={`vis n${imgs.length}`} data-hot>
        {imgs.length ? imgs.map(s => <img key={s} src={imgUrl(s)} alt={title} loading="lazy" onClick={() => onZoom(s)} />) : <span className="ph">{title?.[0]}</span>}
      </div>
      <div className="info">
        <span className="idx">{pad(i + 1)} / {pad(total)}</span>
        <h3>{title}</h3>
        {desc && <p className="desc">{desc}</p>}
        {!!p.tech?.length && <ul className="stack">{p.tech.map(x => <li key={x}>{x}</li>)}</ul>}
        <div className="links">
          {p.site_url && <a href={p.site_url} target="_blank" rel="noreferrer">{t.demo}<FiArrowUpRight /></a>}
          {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer">{t.gh}<FiArrowUpRight /></a>}
          {p.bot_url && <a href={p.bot_url} target="_blank" rel="noreferrer">{t.bot}<FiArrowUpRight /></a>}
        </div>
        <Rate id={p.id} t={t} />
      </div>
    </Reveal>
  )
}

function Rate({ id, t }) {
  const key = `rated_${id}`
  const [done, setDone] = useState(!!localStorage.getItem(key))
  const [h, setH] = useState(0)
  const rate = async n => {
    const { error } = await sb.from('ratings').insert({ project_id: id, stars: n })
    if (!error) { localStorage.setItem(key, n); setDone(true) }
  }
  if (done) return <p className="rate muted">{t.thanks}</p>
  return (
    <div className="rate" onMouseLeave={() => setH(0)}>
      <span>{t.rate}</span>
      {[1, 2, 3, 4, 5].map(n => <button key={n} className={n <= h ? 'lit' : ''} onMouseEnter={() => setH(n)} onClick={() => rate(n)} aria-label={`${n}`}><FaStar /></button>)}
    </div>
  )
}

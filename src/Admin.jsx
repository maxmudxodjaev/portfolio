import { useEffect, useState } from 'react'
import { FiLock, FiEdit2, FiUpload, FiTrash2, FiDownload, FiPlus, FiLogOut, FiArchive } from 'react-icons/fi'
import { FaStar } from 'react-icons/fa'
import { sb, imgUrl } from './lib'

const BASE = ['React', 'Next.js', 'Vite', 'HTML', 'CSS', 'JavaScript', 'TypeScript', 'Supabase', 'Tailwind', 'Node.js', 'Telegram Bot']
const EMPTY = { title_ru: '', title_en: '', desc_ru: '', desc_en: '', site_url: '', github_url: '', bot_url: '', tech: [] }

export default function Admin() {
  const [session, setSession] = useState(null)
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  useEffect(() => { sb.auth.getSession().then(({ data }) => setSession(data.session)) }, [])

  const login = async e => {
    e.preventDefault()
    // Supabase требует пароль от 6 символов: "2011" превращается в "201100"
    const { data, error } = await sb.auth.signInWithPassword({ email: import.meta.env.VITE_ADMIN_EMAIL, password: pass.padEnd(6, '0') })
    error ? setErr('Неверный пароль') : setSession(data.session)
  }

  if (!session) return (
    <form className="login" onSubmit={login}>
      <FiLock size={28} />
      <input type="password" placeholder="Пароль" value={pass} onChange={e => setPass(e.target.value)} autoFocus />
      <button className="btn">Войти</button>
      {err && <p className="err">{err}</p>}
    </form>
  )
  return <Panel onLogout={() => sb.auth.signOut().then(() => setSession(null))} />
}

function Panel({ onLogout }) {
  const [projects, setProjects] = useState([])
  const [ratings, setRatings] = useState([])
  const [f, setF] = useState(EMPTY)
  const [tags, setTags] = useState(BASE)
  const [custom, setCustom] = useState('')
  const [images, setImages] = useState([])
  const [zip, setZip] = useState(null)
  const [busy, setBusy] = useState(false)
  const [editId, setEditId] = useState(null)

  const load = async () => {
    const [p, r] = await Promise.all([
      sb.from('projects').select('*').order('created_at', { ascending: false }),
      sb.from('ratings').select('*').order('created_at', { ascending: false }),
    ])
    setProjects(p.data || []); setRatings(r.data || [])
  }
  useEffect(() => { load() }, [])

  const set = k => e => setF({ ...f, [k]: e.target.value })
  const toggle = x => setF({ ...f, tech: f.tech.includes(x) ? f.tech.filter(y => y !== x) : [...f.tech, x] })
  const addCustom = () => {
    const v = custom.trim(); if (!v) return
    if (!tags.includes(v)) setTags([...tags, v])
    if (!f.tech.includes(v)) setF({ ...f, tech: [...f.tech, v] })
    setCustom('')
  }
  const upload = async (bucket, file) => {
    const path = `${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`
    const { error } = await sb.storage.from(bucket).upload(path, file)
    if (error) throw error
    return path
  }
  const startEdit = p => {
    const { id, created_at, images: im, zip_path, ...fields } = p
    setF({ ...EMPTY, ...fields }); setEditId(id)
    setTags([...new Set([...tags, ...(p.tech || [])])])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const reset = () => { setF(EMPTY); setImages([]); setZip(null); setEditId(null) }
  const save = async e => {
    e.preventDefault(); setBusy(true)
    const form = e.target
    try {
      const old = projects.find(p => p.id === editId)
      const patch = { ...f }
      if (images.length) patch.images = await Promise.all(images.slice(0, 4).map(x => upload('images', x)))
      if (zip) patch.zip_path = await upload('zips', zip)
      const { error } = editId
        ? await sb.from('projects').update(patch).eq('id', editId)
        : await sb.from('projects').insert(patch)
      if (error) throw error
      if (old && images.length) await sb.storage.from('images').remove(old.images || [])
      if (old && zip && old.zip_path) await sb.storage.from('zips').remove([old.zip_path])
      reset(); form.reset(); load()
    } catch (x) { alert(x.message) }
    setBusy(false)
  }
  const remove = async p => {
    await sb.storage.from('images').remove(p.images || [])
    if (p.zip_path) await sb.storage.from('zips').remove([p.zip_path])
    await sb.from('projects').delete().eq('id', p.id); load()
  }
  const download = async path => {
    const { data } = await sb.storage.from('zips').createSignedUrl(path, 60)
    if (data) window.open(data.signedUrl)
  }
  const stats = id => {
    const list = ratings.filter(r => r.project_id === id)
    const avg = list.length ? (list.reduce((s, r) => s + r.stars, 0) / list.length).toFixed(1) : '—'
    return { count: list.length, avg }
  }

  return (
    <div className="page admin">
      <header className="top"><span className="logo">Админка</span>
        <button className="lang" onClick={onLogout}><FiLogOut /> Выйти</button></header>

      <form className="panel" onSubmit={save}>
        <h2 className="display">{editId ? 'Редактирование проекта' : 'Новый проект'}</h2>
        <div className="two">
          <input placeholder="Название (RU)" value={f.title_ru} onChange={set('title_ru')} required />
          <input placeholder="Title (EN)" value={f.title_en} onChange={set('title_en')} />
          <textarea placeholder="Описание и функционал (RU)" value={f.desc_ru} onChange={set('desc_ru')} />
          <textarea placeholder="Description (EN)" value={f.desc_en} onChange={set('desc_en')} />
          <input placeholder="Ссылка на сайт" value={f.site_url} onChange={set('site_url')} />
          <input placeholder="Ссылка на GitHub" value={f.github_url || ''} onChange={set('github_url')} />
          <input placeholder="Ссылка на бота (t.me/...)" value={f.bot_url} onChange={set('bot_url')} />
        </div>
        <div className="chips pick">
          {tags.map(x => <button type="button" key={x} className={f.tech.includes(x) ? 'on' : ''} onClick={() => toggle(x)}>{x}</button>)}
        </div>
        <div className="row">
          <input placeholder="Своя технология" value={custom} onChange={e => setCustom(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustom())} />
          <button type="button" className="btn ghost" onClick={addCustom}><FiPlus /> Добавить</button>
        </div>
        <label className="file"><FiUpload /> Фото (до 4): {images.length || (editId ? 'оставить текущие' : 'не выбраны')}
          <input type="file" accept="image/*" multiple onChange={e => setImages([...e.target.files].slice(0, 4))} /></label>
        <label className="file"><FiArchive /> Папка проекта (.zip): {zip?.name || (editId ? 'оставить текущую' : 'не выбрана')}
          <input type="file" accept=".zip" onChange={e => setZip(e.target.files[0])} /></label>
        <button className="btn" disabled={busy}>{busy ? 'Загрузка…' : editId ? 'Сохранить изменения' : 'Сохранить проект'}</button>
        {editId && <button type="button" className="btn ghost" onClick={reset}>Отмена</button>}
      </form>

      <section className="panel">
        <h2 className="display">Проекты и оценки</h2>
        {projects.map(p => {
          const s = stats(p.id)
          return (
            <div className="item" key={p.id}>
              {p.images?.[0] && <img src={imgUrl(p.images[0])} alt="" />}
              <div className="grow"><b>{p.title_ru}</b>
                <span className="muted"><FaStar className="gold" /> {s.avg} · {s.count} оценок</span></div>
              <button className="icon" onClick={() => startEdit(p)} aria-label="edit"><FiEdit2 /></button>
              {p.zip_path && <button className="icon" onClick={() => download(p.zip_path)} aria-label="zip"><FiDownload /></button>}
              <button className="icon" onClick={() => confirm('Удалить проект?') && remove(p)} aria-label="delete"><FiTrash2 /></button>
            </div>
          )
        })}
      </section>
    </div>
  )
}

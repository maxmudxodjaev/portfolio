import { createClient } from '@supabase/supabase-js'
export const sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
export const imgUrl = p => sb.storage.from('images').getPublicUrl(p).data.publicUrl

export const T = {
  ru: { works: 'Мои работы', about: 'Обо мне', enter: 'Нажмите, чтобы войти', site: 'Открыть сайт', bot: 'Открыть бота',
    stack: 'Что использовано', rate: 'Оцените проект', thanks: 'Спасибо, оценка отправлена', empty: 'Проекты скоро появятся',
    aboutText: 'Привет! Я Умид — делаю сайты и Telegram-ботов на React, Next.js и Supabase. Здесь собраны мои проекты. Пишите, если хотите сделать что-то вместе.' },
  en: { works: 'My works', about: 'About me', enter: 'Click to enter', site: 'Open website', bot: 'Open bot',
    stack: 'Built with', rate: 'Rate this project', thanks: 'Thanks, your rating was sent', empty: 'Projects are coming soon',
    aboutText: 'Hi! I’m Umid — I build websites and Telegram bots with React, Next.js and Supabase. Here are my projects. Reach out if you want to build something together.' },
}

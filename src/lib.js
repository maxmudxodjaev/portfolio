import { createClient } from '@supabase/supabase-js'
export const sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
export const imgUrl = p => sb.storage.from('images').getPublicUrl(p).data.publicUrl

export const T = {
  en: { explore: 'Explore portfolio', projects: 'My Projects', contacts: 'Contacts', role: 'Websites · Telegram bots', tag: 'Portfolio',
    work: 'Selected work', empty: 'Projects are coming soon', demo: 'Live Demo', gh: 'GitHub', bot: 'Open bot', rate: 'Rate', thanks: 'Thanks for rating',
    connect: 'LET’S CONNECT.', sub: 'Have a project in mind? Let’s build something great together.' },
  ru: { explore: 'Открыть портфолио', projects: 'Мои проекты', contacts: 'Контакты', role: 'Сайты · Telegram-боты', tag: 'Портфолио',
    work: 'Избранные работы', empty: 'Проекты скоро появятся', demo: 'Открыть сайт', gh: 'GitHub', bot: 'Открыть бота', rate: 'Оценить', thanks: 'Спасибо за оценку',
    connect: 'ДАВАЙТЕ СВЯЖЕМСЯ.', sub: 'Есть идея проекта? Давайте создадим что-то крутое вместе.' },
}

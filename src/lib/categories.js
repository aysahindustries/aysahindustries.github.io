// Categories are managed by the admin in Site settings, one per line:  Name | emoji
export function parseCategories(text) {
  return String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [name, icon] = l.split('|').map((x) => (x || '').trim())
      return { name, icon: icon || '🚗' }
    })
    .filter((c) => c.name)
}

export const isPromo = (p) =>
  Number(p.old_price_pi) > Number(p.price_pi) && Number(p.price_pi) > 0 && (!p.promo_until || new Date(p.promo_until + 'T23:59:59') >= new Date())

export const discount = (p) => Math.round((1 - Number(p.price_pi) / Number(p.old_price_pi)) * 100)

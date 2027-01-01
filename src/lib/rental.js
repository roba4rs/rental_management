// Small rules shared by the rental screens.
const pad = (n) => String(n).padStart(2, '0')
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const today = () => toISO(new Date())

export function addDays(iso, days) {
  const [y, m, d] = iso.split('-').map(Number)
  return toISO(new Date(y, m - 1, d + days))
}

// Same day and next day both count as one day.
export const rentalDays = (pickup, ret) => Math.max(1, Math.round((Date.parse(ret) - Date.parse(pickup)) / 864e5))

// "+251 911 23-45-67" and "0911234567" are the same customer.
export function cleanPhone(phone) {
  const digits = phone.replace(/\D/g, '')
  return digits.startsWith('251') && digits.length === 12 ? `0${digits.slice(3)}` : digits
}

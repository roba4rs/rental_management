import { useEffect, useState } from 'react'
import { findByPhone, searchCustomers } from '../lib/customers'
import { cleanPhone } from '../lib/rental'

export default function CustomerFields({ customer, onChange }) {
  const [typing, setTyping] = useState(false)
  const [found, setFound] = useState({ query: '', list: [] })
  const [phoneMatch, setPhoneMatch] = useState(null)

  const query = customer.name.trim()
  const phone = cleanPhone(customer.phone)
  const matches = typing && found.query === query ? found.list : []
  const samePhone = phoneMatch?.phone === phone && phoneMatch.id !== customer.id ? phoneMatch : null

  // Wait for a pause in typing before asking the database.
  useEffect(() => {
    if (!typing || query.length < 2) return
    const timer = setTimeout(() => {
      searchCustomers(query).then((list) => setFound({ query, list })).catch(() => {})
    }, 250)
    return () => clearTimeout(timer)
  }, [query, typing])

  useEffect(() => {
    if (phone.length < 9) return
    const timer = setTimeout(() => findByPhone(phone).then(setPhoneMatch).catch(() => {}), 250)
    return () => clearTimeout(timer)
  }, [phone])

  function pick(match) {
    onChange({ id: match.id, name: match.name, phone: match.phone, address: match.address ?? '', idFilePath: match.id_file_path })
    setTyping(false)
  }

  const set = (field) => (e) => onChange({ ...customer, [field]: e.target.value })

  return (
    <>
      <label>
        <span>Name · <span lang="am">ስም</span></span>
        <input required autoComplete="off" value={customer.name}
          onChange={(e) => {
            setTyping(true)
            // A different name means a different customer.
            onChange(customer.id ? { name: e.target.value, phone: '', address: '' } : { ...customer, name: e.target.value })
          }} />
      </label>

      {matches.length > 0 && (
        <ul className="matches">
          {matches.map((match) => (
            <li key={match.id}>
              <button type="button" onClick={() => pick(match)}>
                <strong>{match.name}</strong>
                <span>{match.phone}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <label>
        <span>Phone number · <span lang="am">ስልክ ቁጥር</span></span>
        <input required type="tel" autoComplete="off" placeholder="09…" value={customer.phone}
          onChange={(e) => {
            setTyping(false)
            onChange({ ...customer, id: undefined, idFilePath: undefined, phone: e.target.value })
          }} />
      </label>

      {samePhone && (
        <button type="button" className="same-phone" onClick={() => pick(samePhone)}>
          This number belongs to <strong>{samePhone.name}</strong>. Tap to use.
          <span lang="am">ይህ ስልክ የተመዘገበ ደንበኛ ነው</span>
        </button>
      )}

      <label>
        <span>Address (optional) · <span lang="am">አድራሻ</span></span>
        <input autoComplete="off" value={customer.address} onChange={set('address')} />
      </label>
    </>
  )
}

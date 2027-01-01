import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Paperclip } from 'lucide-react'
import CustomerFields from '../components/CustomerFields'
import { findByPhone } from '../lib/customers'
import { addDays, cleanPhone, rentalDays, today } from '../lib/rental'
import './NewRental.css'

const STEPS = [
  { en: 'Details', am: 'ዝርዝር' },
  { en: 'Choose items', am: 'ዕቃ ይምረጡ' },
  { en: 'Payment', am: 'ክፍያ' },
]

export default function NewRental() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' })
  const [idFile, setIdFile] = useState(null) // uploaded when the rental is confirmed
  const [pickup, setPickup] = useState(today)
  const [ret, setRet] = useState(() => addDays(today(), 1))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const days = rentalDays(pickup, ret)

  async function handleNext(e) {
    e.preventDefault()
    const phone = cleanPhone(customer.phone)
    if (!customer.name.trim()) return setError('Enter the name. · ስም ያስገቡ')
    if (phone.length < 9) return setError('Enter a full phone number. · ሙሉ ስልክ ቁጥር ያስገቡ')
    if (ret < pickup) return setError('Return date is before pickup. · የመመለሻ ቀኑ ተሳስቷል')

    setBusy(true)
    setError('')
    try {
      const existing = await findByPhone(phone)
      if (existing && existing.id !== customer.id) {
        setError(`This number is already saved for ${existing.name} · Tap the yellow box to use that customer, or change the number`)
      } else {
        setCustomer({ ...customer, phone })
        setStep(1)
        scrollTo(0, 0)
      }
    } catch {
      setError('Could not check the customer. Check your internet. · ኢንተርኔትዎን ያረጋግጡ')
    }
    setBusy(false)
  }

  return (
    <div className="new-rental">
      <header className="flow-head">
        <button type="button" aria-label="Back" onClick={() => (step ? setStep(step - 1) : navigate(-1))}>
          <ChevronLeft />
        </button>
        <div>
          <h1>New rental</h1>
          <p className="welcome-am" lang="am">አዲስ ኪራይ</p>
        </div>
      </header>
      <div className="flow-bars">
        {STEPS.map((s, i) => <i key={s.en} className={i <= step ? 'done' : ''} />)}
      </div>
      <p className="flow-step">Step {step + 1} of 3: {STEPS[step].en} · <span lang="am">{STEPS[step].am}</span></p>

      {step === 0 ? (
        <form className="flow-form" onSubmit={handleNext} noValidate>
          <CustomerFields customer={customer} onChange={setCustomer} />

          <label className="attach">
            <Paperclip />
            <span>
              {idFile?.name ?? (customer.idFilePath ? 'ID on file. Tap to replace.' : 'Attach ID (optional)')}
              {' · '}<span lang="am">መታወቂያ</span>
            </span>
            <input type="file" accept="image/*,application/pdf" onChange={(e) => setIdFile(e.target.files[0] ?? null)} />
          </label>

          <div className="dates">
            <label>
              <span>Pickup · <span lang="am">መውሰጃ</span></span>
              <input type="date" required value={pickup}
                onChange={(e) => {
                  const next = e.target.value
                  if (!next) return
                  setPickup(next)
                  if (ret < next) setRet(addDays(next, 1))
                }} />
            </label>
            <label>
              <span>Return · <span lang="am">መመለሻ</span></span>
              <input type="date" required min={pickup} value={ret} onChange={(e) => e.target.value && setRet(e.target.value)} />
            </label>
          </div>
          <strong className="day-count">{days} {days === 1 ? 'day' : 'days'} · <span lang="am">{days} ቀን</span></strong>

          {error && <p className="flow-error" role="alert">{error}</p>}
          <div className="flow-footer">
            <button className="flow-button" disabled={busy}>Next: choose items · <span lang="am">ዕቃ ይምረጡ</span></button>
          </div>
        </form>
      ) : (
        <p>Choosing items is the next screen to build.</p>
      )}
    </div>
  )
}

import { useState } from 'react'

const tickerItems = [
  ['RELIANCE', '₹2848.59', '▲ 1.04', 'text-emerald-400'],
  ['TCS', '₹3918.80', '▼ 3.00', 'text-rose-400'],
  ['INFY', '₹1764.67', '▲ 2.37', 'text-emerald-400'],
  ['HDFCBANK', '₹1898.49', '▲ 4.34', 'text-emerald-400'],
  ['WIPRO', '₹544.22', '▲ 1.52', 'text-emerald-400'],
  ['TATAMOTORS', '₹1025.19', '▲ 1.74', 'text-emerald-400'],
  ['ICICIBANK', '₹1314.40', '▲ 0.82', 'text-emerald-400'],
]

const inputClasses =
  'mt-2 w-full rounded-lg border border-[#1e2532] bg-[#131a29] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-[#00d68f] focus:ring-2 focus:ring-[#00d68f]/20'

function RegisterPage({ onRegister, onSignIn }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(field, value) {
    setFormData((currentData) => ({ ...currentData, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)

    try {
      await onRegister?.({
        username: formData.fullName,
        email: formData.email,
        password: formData.password,
      })
    } catch (requestError) {
      setError(requestError.message ?? 'Unable to create your account.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-svh bg-[#080b14] text-white">
      <div className="overflow-x-auto border-b border-[#1e2532] bg-[#080b14] py-2.5">
        <div className="flex min-w-max items-center gap-8 px-8 font-mono text-xs tracking-wide">
          {tickerItems.map(([symbol, price, change, changeColor]) => (
            <span key={symbol} className="whitespace-nowrap text-slate-500">
              {symbol}{' '}
              <strong className="font-medium text-slate-100">{price}</strong>{' '}
              <strong className={changeColor}>{change}</strong>
            </span>
          ))}
        </div>
      </div>

      <main className="mx-auto flex min-h-[calc(100svh-43px)] w-full max-w-md flex-col justify-center px-6 py-14">
        <header className="text-center">
          <div className="flex items-center justify-center gap-3 text-[#00d68f]">
            <span className="grid size-11 place-items-center rounded-xl bg-[#0f2e22]">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m4 16 5-6 4 3 7-8" />
                <path d="M17 5h3v3" />
              </svg>
            </span>
            <span className="text-5xl font-medium tracking-tight">stockWatch</span>
          </div>
          <h1 className="mt-8 text-[28px] font-semibold tracking-tight text-white">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-slate-400">Start tracking your portfolio today</p>
        </header>

        <form className="mt-10 space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-[11px] font-medium tracking-[0.16em] text-slate-400">FULL NAME</span>
            <input
              className={inputClasses}
              value={formData.fullName}
              onChange={(event) => updateField('fullName', event.target.value)}
              placeholder="John Doe"
              autoComplete="name"
              required
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-medium tracking-[0.16em] text-slate-400">EMAIL</span>
            <input
              className={inputClasses}
              type="email"
              value={formData.email}
              onChange={(event) => updateField('email', event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>

          <PasswordField
            label="PASSWORD"
            value={formData.password}
            onChange={(value) => updateField('password', value)}
            visible={showPassword}
            onToggle={() => setShowPassword((currentValue) => !currentValue)}
            autoComplete="new-password"
          />

          <PasswordField
            label="CONFIRM PASSWORD"
            value={formData.confirmPassword}
            onChange={(value) => updateField('confirmPassword', value)}
            visible={showConfirmation}
            onToggle={() => setShowConfirmation((currentValue) => !currentValue)}
            autoComplete="new-password"
          />

          <button
            className="mt-3 w-full rounded-lg bg-[#00d68f] py-3.5 font-semibold text-[#06110d] transition hover:bg-[#00bf7d] disabled:cursor-wait disabled:opacity-70"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        {error && (
          <p className="mt-5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300" role="alert">
            {error}
          </p>
        )}

        <p className="mt-8 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <button className="font-medium text-[#00d68f] hover:text-[#35e4aa]" type="button" onClick={onSignIn}>
            Sign in
          </button>
        </p>
      </main>

      <button
        className="fixed bottom-5 right-5 grid size-10 place-items-center rounded-full border border-slate-600 bg-slate-700 text-xl text-white shadow-lg transition hover:bg-slate-600"
        type="button"
        aria-label="Help"
      >
        ?
      </button>
    </div>
  )
}

function PasswordField({ label, value, onChange, visible, onToggle, autoComplete }) {
  return (
    <label className="block">
      <span className="text-[11px] font-medium tracking-[0.16em] text-slate-400">{label}</span>
      <span className="relative mt-2 block">
        <input
          className={`${inputClasses} mt-0 pr-12`}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="••••••••"
          autoComplete={autoComplete}
          required
        />
        <button
          className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-500 transition hover:text-slate-300"
          type="button"
          onClick={onToggle}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        >
          <EyeIcon visible={visible} />
        </button>
      </span>
    </label>
  )
}

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.1A10.8 10.8 0 0 1 12 5c5.2 0 8.8 4.4 9.8 7-0.4 1.1-1.2 2.4-2.4 3.6M6.6 6.6C4.7 8 3.4 10.2 2.2 12c1 2.6 4.6 7 9.8 7 1.4 0 2.6-.3 3.8-.8" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

export default RegisterPage

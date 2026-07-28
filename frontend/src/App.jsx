import { useEffect, useMemo, useState } from 'react'
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import RegisterPage from './components/RegisterPage'

ChartJS.register(CategoryScale, Filler, Legend, LineElement, LinearScale, PointElement, Tooltip)

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'
const TOKEN_STORAGE_KEY = 'stockwatch_access_token'
const inputClasses = 'mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20'
const tickers = [
  ['RELIANCE', '₹2848.59', '▲ 1.04', true], ['TCS', '₹3918.80', '▼ 3.00', false],
  ['INFY', '₹1764.67', '▲ 2.37', true], ['HDFCBANK', '₹1898.49', '▲ 4.34', true],
  ['WIPRO', '₹544.22', '▲ 1.52', true], ['TATAMOTORS', '₹1025.19', '▲ 1.74', true],
]

function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) ?? '')
  const [user, setUser] = useState(null)
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [symbol, setSymbol] = useState('AAPL')
  const [history, setHistory] = useState(null)
  const [chartError, setChartError] = useState('')

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!savedToken) return

    async function restoreSession() {
      try {
        const response = await fetch(`${API_BASE_URL}/users/me`, {
          headers: { Authorization: `Bearer ${savedToken}` },
        })
        if (!response.ok) throw new Error('Your session has expired. Please sign in again.')
        setToken(savedToken)
        setUser(await response.json())
      } catch (requestError) {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        setToken('')
        setUser(null)
        setError(requestError.message)
      }
    }

    restoreSession()
  }, [])

  const chartData = useMemo(() => history && ({
    labels: history.prices.map((price) => price.date),
    datasets: [{
      label: `${history.symbol} closing price`,
      data: history.prices.map((price) => price.close),
      borderColor: '#34d399',
      backgroundColor: 'rgba(52, 211, 153, 0.12)',
      fill: true,
      tension: 0.25,
      pointRadius: 0,
      pointHoverRadius: 4,
    }],
  }), [history])

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: { legend: { display: false } },
    scales: {
      x: { border: { color: '#334155' }, grid: { display: false }, ticks: { color: '#94a3b8', maxTicksLimit: 8 } },
      y: { border: { color: '#334155' }, grid: { color: 'rgba(71, 85, 105, 0.3)' }, ticks: { color: '#94a3b8', callback: (value) => `$${value}` } },
    },
  }), [])

  async function loadUser(accessToken) {
    try {
      const response = await fetch(`${API_BASE_URL}/users/me`, { headers: { Authorization: `Bearer ${accessToken}` } })
      if (!response.ok) throw new Error('Your session has expired. Please sign in again.')
      setToken(accessToken)
      setUser(await response.json())
    } catch (requestError) {
      logout()
      setError(requestError.message)
    }
  }

  async function submitAuth(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)
    const isLogin = mode === 'login'
    const body = isLogin ? { email: form.email, password: form.password } : form

    try {
      const response = await fetch(`${API_BASE_URL}${isLogin ? '/auth/login' : '/auth/register'}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail ?? 'Authentication request failed.')
      if (!isLogin) {
        setMode('login')
        setForm((current) => ({ ...current, password: '' }))
        setMessage('Account created. Sign in to open your dashboard.')
        return
      }
      localStorage.setItem(TOKEN_STORAGE_KEY, data.access_token)
      setForm({ username: '', email: '', password: '' })
      await loadUser(data.access_token)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  async function loadChart(event) {
    event.preventDefault()
    const normalizedSymbol = symbol.trim().toUpperCase()
    if (!normalizedSymbol) return
    setChartError('')
    try {
      const response = await fetch(`${API_BASE_URL}/stocks/${encodeURIComponent(normalizedSymbol)}/history`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (response.status === 401) {
        logout()
        throw new Error('Your session has expired. Please sign in again.')
      }
      if (!response.ok) throw new Error(data.detail ?? 'Unable to load stock history.')
      setSymbol(normalizedSymbol)
      setHistory(data)
    } catch (requestError) {
      setChartError(requestError.message)
    }
  }

  async function registerFromPage(payload) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail ?? 'Unable to create your account.')
    }

    setMode('login')
    setForm({ username: '', email: payload.email, password: '' })
    setMessage('Account created. Sign in to open your dashboard.')
  }

  function logout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken('')
    setUser(null)
    setHistory(null)
  }

  if (!user && mode === 'register') {
    return <RegisterPage onRegister={registerFromPage} onSignIn={() => setMode('login')} />
  }

  return (
    <div className="min-h-svh bg-[#060912] text-slate-100">
      <TickerBar />
      {user ? (
        <Dashboard user={user} symbol={symbol} setSymbol={setSymbol} loadChart={loadChart} logout={logout} history={history} chartData={chartData} chartOptions={chartOptions} chartError={chartError} />
      ) : (
        <AuthScreen mode={mode} setMode={setMode} form={form} setForm={setForm} showPassword={showPassword} setShowPassword={setShowPassword} submitAuth={submitAuth} loading={loading} error={error} message={message} />
      )}
    </div>
  )
}

function TickerBar() {
  return <div className="overflow-hidden border-b border-slate-800 bg-[#080b13] py-2.5"><div className="flex min-w-max items-center gap-8 px-8 font-mono text-xs tracking-wide">{tickers.map(([name, price, change, up]) => <span key={name} className="whitespace-nowrap text-slate-500">{name} <b className="ml-1 font-medium text-slate-100">{price}</b> <b className={up ? 'font-medium text-emerald-400' : 'font-medium text-rose-400'}>{change}</b></span>)}</div></div>
}

function Brand() {
  return <div className="flex items-center justify-center gap-3 text-emerald-400"><span className="grid size-11 place-items-center rounded-xl bg-emerald-500/15"><svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="m4 16 5-6 4 3 7-8" /><path d="M17 5h3v3" /></svg></span><span className="text-5xl font-light tracking-tight">stockWatch</span></div>
}

function AuthScreen({ mode, setMode, form, setForm, showPassword, setShowPassword, submitAuth, loading, error, message }) {
  const isLogin = mode === 'login'
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))
  return <main className="mx-auto flex min-h-[calc(100svh-43px)] w-full max-w-md flex-col justify-center px-6 py-14"><Brand /><section className="mt-8"><h1 className="text-center text-3xl font-medium tracking-tight text-slate-50">{isLogin ? 'Welcome back' : 'Create your account'}</h1><p className="mt-2 text-center text-slate-400">{isLogin ? 'Sign in to your portfolio dashboard' : 'Start tracking your portfolio today'}</p><form className="mt-10 space-y-5" onSubmit={submitAuth}>{!isLogin && <label className="block"><span className="text-xs font-medium tracking-[0.16em] text-slate-400">USERNAME</span><input className={inputClasses} value={form.username} onChange={(event) => update('username', event.target.value)} placeholder="your_username" required /></label>}<label className="block"><span className="text-xs font-medium tracking-[0.16em] text-slate-400">EMAIL</span><input className={inputClasses} type="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="you@example.com" required /></label><label className="block"><span className="text-xs font-medium tracking-[0.16em] text-slate-400">PASSWORD</span><span className="relative block"><input className={`${inputClasses} pr-12`} type={showPassword ? 'text' : 'password'} value={form.password} onChange={(event) => update('password', event.target.value)} placeholder="••••••••" required /><button className="absolute inset-y-2 right-0 grid w-12 place-items-center text-slate-500 hover:text-slate-300" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}><EyeIcon visible={showPassword} /></button></span></label><button className="mt-3 w-full rounded-lg bg-emerald-400 py-3.5 font-medium text-slate-950 transition hover:bg-emerald-300 disabled:cursor-wait disabled:opacity-70" type="submit" disabled={loading}>{loading ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}</button></form>{error && <p className="mt-5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}{message && <p className="mt-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{message}</p>}<p className="mt-8 text-center text-sm text-slate-400">{isLogin ? 'No account?' : 'Already have an account?'} <button className="font-medium text-emerald-400 hover:text-emerald-300" type="button" onClick={() => setMode(isLogin ? 'register' : 'login')}>{isLogin ? 'Create one' : 'Sign in'}</button></p></section></main>
}

function Dashboard({ user, symbol, setSymbol, loadChart, logout, history, chartData, chartOptions, chartError }) {
  return <main className="mx-auto w-full max-w-6xl px-6 py-10"><header className="flex flex-col justify-between gap-6 border-b border-slate-800 pb-7 sm:flex-row sm:items-center"><div className="scale-75 origin-left sm:scale-90"><Brand /></div><div className="flex items-center gap-4 text-sm text-slate-400"><span>Signed in as <b className="font-medium text-slate-200">{user.username}</b></span><button className="rounded-lg border border-slate-700 px-3 py-2 text-slate-300 hover:border-slate-500 hover:text-white" type="button" onClick={logout}>Log out</button></div></header><section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-2xl shadow-black/20"><form className="flex flex-col gap-4 sm:flex-row sm:items-end" onSubmit={loadChart}><label className="block flex-1"><span className="text-xs font-medium tracking-[0.16em] text-slate-400">STOCK SYMBOL</span><input className={inputClasses} value={symbol} onChange={(event) => setSymbol(event.target.value)} placeholder="AAPL" maxLength="20" /></label><button className="rounded-lg bg-emerald-400 px-6 py-3 font-medium text-slate-950 hover:bg-emerald-300" type="submit">Load chart</button></form>{chartError && <p className="mt-5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{chartError}</p>}</section><section className="mt-6 min-h-112 rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-2xl shadow-black/20">{chartData ? <><div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><h2 className="text-2xl font-medium text-slate-100">{history.symbol}</h2><p className="mt-1 text-sm text-slate-400">Last refreshed: {history.last_refreshed} · {history.timezone}</p></div><span className="w-fit rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">{history.prices.length} trading days</span></div><div className="h-85"><Line data={chartData} options={chartOptions} /></div></> : <p className="grid min-h-90 place-items-center text-slate-500">Load a symbol to view its price chart.</p>}</section></main>
}

function EyeIcon({ visible }) {
  return <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">{visible ? <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.1A10.8 10.8 0 0 1 12 5c5.2 0 8.8 4.4 9.8 7-0.4 1.1-1.2 2.4-2.4 3.6M6.6 6.6C4.7 8 3.4 10.2 2.2 12c1 2.6 4.6 7 9.8 7 1.4 0 2.6-.3 3.8-.8" /> : <><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" /><circle cx="12" cy="12" r="3" /></>}</svg>
}

export default App

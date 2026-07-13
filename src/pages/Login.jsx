import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    setBusy(true)

    if (mode === 'signup') {
      if (!username.trim()) {
        setError('Username is required.')
        setBusy(false)
        return
      }
      const { data, error } = await signUp({ email, password, username, fullName })
      if (error) {
        setError(error.message)
      } else if (data.session) {
        navigate('/')
      } else {
        // Email confirmation is on — no session returned yet.
        setInfo('Account created. Check your email to confirm, then sign in.')
        setMode('signin')
      }
    } else {
      const { error } = await signIn({ email, password })
      if (error) setError(error.message)
      else navigate('/')
    }
    setBusy(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-insta-bg px-4">
      <div className="w-full max-w-sm">
        <div className="card px-8 py-10">
          <h1 className="text-center text-3xl font-bold mb-8 tracking-tight">
            InstaWebClude
          </h1>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'signup' && (
              <>
                <input
                  className="input-field"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                />
                <input
                  className="input-field"
                  placeholder="Full name (optional)"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                />
              </>
            )}
            <input
              className="input-field"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            <input
              className="input-field"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              required
              minLength={6}
            />

            {error && <p className="text-sm text-red-500">{error}</p>}
            {info && <p className="text-sm text-green-600">{info}</p>}

            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'signup' ? 'Sign up' : 'Log in'}
            </button>
          </form>
        </div>

        <div className="card mt-3 px-8 py-5 text-center text-sm">
          {mode === 'signup' ? (
            <>
              Have an account?{' '}
              <button
                className="text-insta-blue font-semibold"
                onClick={() => {
                  setMode('signin')
                  setError('')
                }}
              >
                Log in
              </button>
            </>
          ) : (
            <>
              Don&apos;t have an account?{' '}
              <button
                className="text-insta-blue font-semibold"
                onClick={() => {
                  setMode('signup')
                  setError('')
                }}
              >
                Sign up
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

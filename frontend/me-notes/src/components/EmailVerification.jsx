import { useEffect, useState } from 'react'
import { verifySignup } from '../apiHandler/authApi.js'

export default function EmailVerification({ email, onBack, onVerified, signup }) {
  const [code, setCode] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(60)
  const [error, setError] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)

  useEffect(() => {
    if (secondsLeft <= 0) return undefined

    const timer = window.setTimeout(() => {
      setSecondsLeft((remaining) => remaining - 1)
    }, 1000)

    return () => window.clearTimeout(timer)
  }, [secondsLeft])

  async function handleVerify(event) {
    event.preventDefault()
    setError('')
    setIsVerifying(true)

    try {
      await verifySignup({ ...signup, code })
      onVerified()
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail || 'Code verification failed.'
      )
    } finally {
      setIsVerifying(false)
    }
  }

  return (
    <section className="auth-card">
      <h1 className="auth-title">Verify your email</h1>
      <p className="auth-footer">
        Enter the six-digit code sent to {email}.
      </p>
      <p className="mt-2 text-center text-sm text-cyan-200" aria-live="polite">
        {secondsLeft > 0
          ? `Code expires in ${secondsLeft} seconds.`
          : 'The code has expired. Go back to request another.'}
      </p>
      <form className="auth-form" onSubmit={handleVerify}>
        <div>
          <label className="auth-label" htmlFor="verification-code">
            Verification code
          </label>
          <input
            autoComplete="one-time-code"
            className="auth-input text-center tracking-[0.35em]"
            id="verification-code"
            inputMode="numeric"
            maxLength={6}
            name="code"
            onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
            pattern="[0-9]{6}"
            required
            type="text"
            value={code}
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-rose-300">
            {error}
          </p>
        )}
        <button
          className="auth-submit"
          disabled={secondsLeft === 0 || isVerifying}
          type="submit"
        >
          {isVerifying ? 'Verifying…' : 'Verify and create account'}
        </button>
        <button className="auth-switch" onClick={onBack} type="button">
          Back to signup
        </button>
      </form>
    </section>
  )
}

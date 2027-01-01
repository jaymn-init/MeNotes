import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getCsrfToken, requestSignupCode } from '../apiHandler/authApi.js'
import LavaBackground from './background/lavaBackground.jsx'
import EmailVerification from './EmailVerification.jsx'

export function SignUpPage() {
  const navigate = useNavigate()
  const [pendingSignup, setPendingSignup] = useState(null)
  const [signupError, setSignupError] = useState('')
  const [isSending, setIsSending] = useState(false)

  async function handleSignup(event) {
    event.preventDefault()
    setSignupError('')
    setIsSending(true)

    const formData = new FormData(event.currentTarget)
    const signup = {
      name: String(formData.get('username')).trim(),
      email: String(formData.get('email')).trim(),
      password: String(formData.get('password')),
    }

    try {
      await getCsrfToken()
      await requestSignupCode({ email: signup.email, name: signup.name })
      setPendingSignup(signup)
    } catch (error) {
      setSignupError(
        error.response?.data?.detail || 'Unable to send the verification email.'
      )
    } finally {
      setIsSending(false)
    }
  }

  function finishSignup() {
    window.alert('Account created successfully!')
    navigate('/home')
  }

  return (
    <div className="auth-page">
      <LavaBackground />
      {pendingSignup ? (
        <EmailVerification
          email={pendingSignup.email}
          onBack={() => setPendingSignup(null)}
          onVerified={finishSignup}
          signup={pendingSignup}
        />
      ) : (
        <section className="auth-card">
          <h1 className="auth-title">Create your account</h1>
          <form className="auth-form" onSubmit={handleSignup}>
            <div>
              <label className="auth-label" htmlFor="signup-username">
                Username
              </label>
              <input
                autoComplete="username"
                className="auth-input"
                id="signup-username"
                name="username"
                required
                type="text"
              />
            </div>
            <div>
              <label className="auth-label" htmlFor="signup-email">
                Email
              </label>
              <input
                autoComplete="email"
                className="auth-input"
                id="signup-email"
                name="email"
                required
                type="email"
              />
            </div>
            <div>
              <label className="auth-label" htmlFor="signup-password">
                Password
              </label>
              <input
                autoComplete="new-password"
                className="auth-input"
                id="signup-password"
                name="password"
                required
                type="password"
              />
            </div>
            {signupError && (
              <p role="alert" className="text-sm text-rose-300">
                {signupError}
              </p>
            )}
            <button className="auth-submit" disabled={isSending} type="submit">
              {isSending ? 'Sending code…' : 'Send verification code'}
            </button>
          </form>
          <p className="auth-footer">
            Already have an account?{' '}
            <Link className="auth-switch" to="/login">
              Log in
            </Link>
          </p>
        </section>
      )}
    </div>
  )
}

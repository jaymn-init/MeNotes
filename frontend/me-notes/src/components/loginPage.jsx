import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getCsrfToken, loginUser } from '../apiHandler/authApi.js'
import LavaBackground from './background/lavaBackground.jsx'

export function LoginPage() {
  
  const [loginError, setLoginError] = useState('')

  async function handleLogin(event) {
    event.preventDefault()
    
    setLoginError('')

    const formData = new FormData(event.currentTarget)

    try {
      await getCsrfToken()
      // Send credentials through the API handler in the POST body, never the URL.
      await loginUser({
        name: formData.get('name'),
        password: formData.get('password'),
      })
      useNavigate('/home')
    } catch (error) {
      setLoginError(
        error.response?.data?.detail ||
          'Unable to log in. Check your details and try again.'
      )
    }
  }

  return (
    <div className="auth-page">
      <LavaBackground />
      <section className="auth-card">
        <h1 className="auth-title">Welcome</h1>
        <form className="auth-form" onSubmit={handleLogin}>
          <div>
            <label className="auth-label" htmlFor="login-username">
              Username
            </label>
            <input
              autoComplete="username"
              className="auth-input"
              id="login-username"
              name="name"
              required
              type="text"
            />
          </div>
          <div>
            <label className="auth-label" htmlFor="login-password">
              Password
            </label>
            <input
              autoComplete="current-password"
              className="auth-input"
              id="login-password"
              name="password"
              required
              type="password"
            />
          </div>
          <button className="auth-submit" type="submit">
            Log in
          </button>
          {loginError && (
            <p role="alert" className="text-sm text-rose-300">
              {loginError}
            </p>
          )}
        </form>
        <p className="auth-footer">
          Don't have an account?{' '}
          <Link className="auth-switch" to="/signup">
            Sign up
          </Link>
        </p>
      </section>
    </div>
  )
}

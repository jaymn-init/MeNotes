import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getCurrentSession } from '../apiHandler/authApi.js'

export default function ProtectedRoute({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(null)

  useEffect(() => {
    let active = true

    getCurrentSession()
      .then(() => active && setIsLoggedIn(true))
      .catch(() => active && setIsLoggedIn(false))

    return () => {
      active = false
    }
  }, [])

  if (isLoggedIn === null) {
    return (
      <p role="status" className="text-slate-200">
        Checking your session…
      </p>
    )
  }

  return isLoggedIn ? children : <Navigate to="/login" replace />
}


import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import API_BASE_URL from '../config/api'

function ProtectedRoute({ children }) {
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    async function checkAuthentication() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/me`,
          {
            method: 'GET',
            credentials: 'include',
          }
        )

        if (response.ok) {
          setStatus('authenticated')
        } else if (response.status === 401) {
          setStatus('unauthenticated')
        } else {
          setStatus('error')
        }
      } catch (error) {
        console.error('Authentication check failed:', error)
        setStatus('error')
      }
    }

    checkAuthentication()
  }, [])

  if (status === 'loading') {
    return <p>Checking authentication...</p>
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace />
  }

  if (status === 'error') {
    return <p>Unable to verify your login. Please try again.</p>
  }

  return children
}

export default ProtectedRoute

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Profile.css'
import API_BASE_URL from '../config/api'

function Profile() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/me`,
          {
            credentials: 'include',
          }
        )

        const data = await response.json()

        if (response.status === 401) {
          navigate('/login')
          return
        }

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load profile.')
        }

        setUser(data.user)
      } catch (error) {
        console.error('Profile loading error:', error)
        setError(error.message || 'Could not load your profile.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfile()
  }, [navigate])

  if (isLoading) {
    return <div className="page-message">Loading profile...</div>
  }

  if (error) {
    return <div className="page-message error-message">{error}</div>
  }

  if (!user) {
    return <div className="page-message">Profile not found.</div>
  }

  return (
    <section className="profile-page">
      <div className="profile-heading">
        <h1>My Profile</h1>
        <p>View your InterviewMate account information.</p>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">
          {user.name?.charAt(0).toUpperCase() || 'U'}
        </div>

        <h2>{user.name}</h2>

        <div className="profile-details">
          <div className="profile-field">
            <span>Full Name</span>
            <p>{user.name}</p>
          </div>

          <div className="profile-field">
            <span>Email Address</span>
            <p>{user.email}</p>
          </div>
        </div>

        <button
          className="profile-history-button"
          onClick={() => navigate('/history')}
        >
          View Interview History
        </button>
      </div>
    </section>
  )
}

export default Profile
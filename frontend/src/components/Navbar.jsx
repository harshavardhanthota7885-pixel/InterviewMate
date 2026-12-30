
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Sun, Moon } from 'lucide-react'
import './Navbar.css'
import API_BASE_URL from '../config/api'

function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Load saved theme
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('interviewmate-theme') || 'dark'
  })

  // Apply theme globally and save preference
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('interviewmate-theme', theme)
  }, [theme])

  function toggleTheme() {
    setTheme((previousTheme) =>
      previousTheme === 'dark' ? 'light' : 'dark'
    )
  }

  // Check the logged-in user
  useEffect(() => {
    async function getUser() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/me`,
          {
            credentials: 'include',
          }
        )

        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
        } else {
          setUser(null)
        }
      } catch (error) {
        console.error('Unable to fetch user:', error)
        setUser(null)
      }
    }

    getUser()
  }, [location.pathname])

  // Logout function
  async function handleLogout() {
    setIsLoggingOut(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/logout`,
        {
          method: 'POST',
          credentials: 'include',
        }
      )

      if (!response.ok) {
        throw new Error('Logout failed.')
      }

      setUser(null)
      setMenuOpen(false)
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout error:', error)
      alert('Unable to logout. Please try again.')
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        <span className="logo-mark">I</span>
        <span>Interview<span className="logo-accent">Mate</span></span>
      </Link>

      <div className="navbar-links">
        {user ? (
          <>
            <Link
              to="/"
              className={location.pathname === '/' ? 'active' : ''}
            >
              Home
            </Link>

            <Link
              to="/history"
              className={location.pathname === '/history' ? 'active' : ''}
            >
              Interview History
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className={location.pathname === '/login' ? 'active' : ''}
            >
              Login
            </Link>

            <Link
              to="/register"
              className={location.pathname === '/register' ? 'active' : ''}
            >
              Create Account
            </Link>
          </>
        )}

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          type="button"
        >
          {theme === 'dark' ? (
            <Sun size={19} />
          ) : (
            <Moon size={19} />
          )}
        </button>

        {user && (
          <div className="profile-menu">
            <button
              className="profile-button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Open account menu"
              aria-expanded={menuOpen}
              type="button"
            >
              <span className="profile-avatar">
                {user.name?.charAt(0).toUpperCase() || 'U'}
              </span>
            </button>

            {menuOpen && (
              <div className="profile-dropdown">
                <div className="profile-info">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>

                <div className="dropdown-divider" />

                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                >
                  My Profile
                </Link>

                <Link
                  to="/history"
                  onClick={() => setMenuOpen(false)}
                >
                  Interview History
                </Link>

                <div className="dropdown-divider" />

                <button
                  className="logout-button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  type="button"
                >
                  {isLoggingOut ? 'Logging out...' : 'Logout'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar

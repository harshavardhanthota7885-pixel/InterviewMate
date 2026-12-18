
import { Link, useLocation } from 'react-router-dom'
import './Navbar.css'

function Navbar() {
  const location = useLocation()

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        InterviewMate
      </Link>

      <div className="navbar-links">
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
      </div>
    </nav>
  )
}

export default Navbar

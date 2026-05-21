import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import toast from 'react-hot-toast'
import './Navbar.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully 👋')
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <Link to={user ? '/dashboard' : '/login'} className="navbar__brand">
        <span className="navbar__logo">🔐</span>
        <span className="navbar__name">EmojiAuth</span>
      </Link>

      <div className="navbar__actions">
        {user ? (
          <>
            <span className="navbar__greeting">
              Hey, <strong>{user.displayName || user.username}</strong> 👋
            </span>
            <button onClick={handleLogout} className="btn btn--ghost navbar__logout">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn--ghost">
              Sign In
            </Link>
            <Link to="/register" className="btn btn--primary navbar__cta">
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}

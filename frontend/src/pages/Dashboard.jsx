import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/useAuth'
import './Dashboard.css'

function getInitials(name = '') {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const TIPS = [
  { emoji: '🎯', text: 'Your emoji sequence is hashed with bcrypt — it\'s never stored in plain text.' },
  { emoji: '🔐', text: 'JWT tokens keep your session alive securely for 7 days.' },
  { emoji: '🦊', text: 'Your account is protected by a unique sequence of 4 emojis.' },
  { emoji: '🛡️', text: 'Even if the database is compromised, your sequence can\'t be reversed.' },
  { emoji: '🌟', text: 'This app uses bcrypt with a cost factor of 12 for maximum security.' },
]

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.success('See you next time! 👋')
    navigate('/login')
  }

  return (
    <main className="dashboard">
      {/* Hero section */}
      <section className="dashboard__hero">
        <div
          className="dashboard__avatar"
          style={{ background: user?.avatarColor || '#cba6f7' }}
        >
          {getInitials(user?.displayName || user?.username || 'U')}
        </div>
        <div className="dashboard__welcome">
          <h1 className="dashboard__greeting">
            Welcome back, <span style={{ color: user?.avatarColor || 'var(--accent)' }}>
              {user?.displayName || user?.username}
            </span>! 🎉
          </h1>
          <p className="dashboard__subtitle">
            You successfully authenticated with your emoji sequence.
          </p>
          <p className="dashboard__email">📧 {user?.email}</p>
          <p className="dashboard__username">🏷️ @{user?.username}</p>
          {user?.createdAt && (
            <p className="dashboard__joined">
              🗓️ Joined {new Date(user.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          )}
        </div>
      </section>

      {/* Stats cards */}
      <section className="dashboard__stats">
        <div className="stat-card">
          <span className="stat-card__icon">🔐</span>
          <div>
            <p className="stat-card__value">bcrypt</p>
            <p className="stat-card__label">Hashing Algorithm</p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-card__icon">🎟️</span>
          <div>
            <p className="stat-card__value">JWT</p>
            <p className="stat-card__label">Session Type</p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-card__icon">🎨</span>
          <div>
            <p className="stat-card__value">Emoji</p>
            <p className="stat-card__label">Auth Method</p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-card__icon">🌿</span>
          <div>
            <p className="stat-card__value">MongoDB</p>
            <p className="stat-card__label">Database</p>
          </div>
        </div>
      </section>

      {/* Security tips */}
      <section className="dashboard__tips">
        <h2 className="dashboard__section-title">🔒 Security Facts</h2>
        <div className="tips-grid">
          {TIPS.map((tip, i) => (
            <div key={i} className="tip-card">
              <span className="tip-card__icon">{tip.emoji}</span>
              <p className="tip-card__text">{tip.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About the project */}
      <section className="dashboard__about">
        <h2 className="dashboard__section-title">🌈 About EmojiAuth</h2>
        <div className="about-content">
          <p>
            <strong>EmojiAuth</strong> is a creative authentication system built with the MERN stack.
            Instead of traditional passwords, users authenticate using a memorable sequence of 4 emojis.
          </p>
          <p>
            The emoji sequence is serialized as a JSON string and hashed using <strong>bcrypt</strong>
            {' '}before being stored in MongoDB — ensuring that even system administrators can&apos;t
            see your secret sequence.
          </p>
          <p>
            Upon successful login, a <strong>JSON Web Token (JWT)</strong> is issued and stored in
            localStorage for session management, enabling secure access to protected routes.
          </p>
        </div>
      </section>

      <div className="dashboard__actions">
        <button onClick={handleLogout} className="btn btn--danger">
          🚪 Sign Out
        </button>
      </div>
    </main>
  )
}

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/useAuth'
import EmojiPicker from '../components/EmojiPicker'

export default function Login() {
  const [username, setUsername] = useState('')
  const [emojiSequence, setEmojiSequence] = useState([])
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username.trim()) {
      toast.error('Please enter your username')
      return
    }
    if (emojiSequence.length !== 4) {
      toast.error('Please select all 4 emojis in your sequence')
      return
    }

    setLoading(true)
    try {
      const data = await login(username, emojiSequence)
      toast.success(data.message || 'Welcome back! 🌟')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
      setEmojiSequence([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <div className="auth-card">
        <div className="auth-card__header">
          <span className="auth-card__icon">🔐</span>
          <h1 className="auth-card__title">Welcome Back</h1>
          <p className="auth-card__subtitle">
            Enter your username and emoji sequence to sign in
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              type="text"
              className="form-input"
              placeholder="Your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Emoji Sequence 🔑</label>
            <p className="login-hint">
              Tap your 4 emojis in the same order you created them
            </p>
            <EmojiPicker
              sequence={emojiSequence}
              onChange={setEmojiSequence}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn btn--primary"
            disabled={loading || emojiSequence.length !== 4}
            style={{ marginTop: '1rem' }}
          >
            {loading ? '⏳ Signing in…' : '✨ Sign In'}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account?{' '}
          <Link to="/register">Sign up here</Link>
        </p>
      </div>
    </main>
  )
}

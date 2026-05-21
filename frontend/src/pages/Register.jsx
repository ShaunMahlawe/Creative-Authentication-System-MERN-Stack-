import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/useAuth'
import EmojiPicker from '../components/EmojiPicker'

const AVATAR_COLORS = [
  '#cba6f7', '#89b4fa', '#a6e3a1', '#fab387', '#f38ba8',
  '#94e2d5', '#f9e2af', '#74c7ec', '#f5c2e7', '#eba0ac',
]

export default function Register() {
  const [step, setStep] = useState(1) // 1 = account info, 2 = emoji sequence
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [emojiSequence, setEmojiSequence] = useState([])
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0])
  const [confirmSequence, setConfirmSequence] = useState([])
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleNext = (e) => {
    e.preventDefault()
    const usernameTrimmed = username.trim()
    if (!usernameTrimmed || !email.trim()) {
      toast.error('Please fill in all required fields')
      return
    }
    if (usernameTrimmed.length < 3) {
      toast.error('Username must be at least 3 characters')
      return
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error('Please enter a valid email address')
      return
    }
    setUsername(usernameTrimmed)
    setStep(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (emojiSequence.length !== 4) {
      toast.error('Choose exactly 4 emojis for your sequence')
      return
    }
    if (JSON.stringify(emojiSequence) !== JSON.stringify(confirmSequence)) {
      toast.error("Sequences don't match! Try again 🔄")
      setConfirmSequence([])
      return
    }

    setLoading(true)
    try {
      await register(username, email, emojiSequence, displayName || username, avatarColor)
      toast.success('Account created! Welcome aboard 🎉')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <div className="auth-card">
        <div className="auth-card__header">
          <span className="auth-card__icon">✨</span>
          <h1 className="auth-card__title">Create Account</h1>
          <p className="auth-card__subtitle">
            {step === 1
              ? 'Tell us about yourself'
              : 'Now set your emoji sequence — your secret key!'}
          </p>
        </div>

        {/* Step indicator */}
        <div className="register-steps">
          <div className={`register-step ${step >= 1 ? 'active' : ''}`}>
            <span className="register-step__num">1</span>
            <span className="register-step__label">Profile</span>
          </div>
          <div className="register-step__connector" />
          <div className={`register-step ${step >= 2 ? 'active' : ''}`}>
            <span className="register-step__num">2</span>
            <span className="register-step__label">Emoji Key</span>
          </div>
        </div>

        {step === 1 ? (
          <form onSubmit={handleNext}>
            <div className="form-group">
              <label className="form-label" htmlFor="username">
                Username *
              </label>
              <input
                id="username"
                type="text"
                className="form-input"
                placeholder="e.g. starfox99"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email *
              </label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="displayName">
                Display Name (optional)
              </label>
              <input
                id="displayName"
                type="text"
                className="form-input"
                placeholder="How should we greet you?"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Pick Your Avatar Color</label>
              <div className="color-picker">
                {AVATAR_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`color-swatch ${avatarColor === color ? 'color-swatch--selected' : ''}`}
                    style={{ background: color }}
                    onClick={() => setAvatarColor(color)}
                    aria-label={`Select color ${color}`}
                  />
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn--primary">
              Continue →
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="emoji-section">
              <h3 className="emoji-section__title">Create your emoji sequence</h3>
              <p className="emoji-section__hint">
                📌 Pick 4 emojis in order — this is your password!
              </p>
              <EmojiPicker
                sequence={emojiSequence}
                onChange={setEmojiSequence}
                disabled={loading}
              />
            </div>

            {emojiSequence.length === 4 && (
              <div className="emoji-section" style={{ marginTop: '1.5rem' }}>
                <h3 className="emoji-section__title">Confirm your sequence</h3>
                <p className="emoji-section__hint">
                  🔁 Pick the same 4 emojis again to confirm
                </p>
                <EmojiPicker
                  sequence={confirmSequence}
                  onChange={setConfirmSequence}
                  disabled={loading}
                />
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  setStep(1)
                  setEmojiSequence([])
                  setConfirmSequence([])
                }}
                style={{ flex: 1 }}
              >
                ← Back
              </button>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={loading || emojiSequence.length !== 4 || confirmSequence.length !== 4}
                style={{ flex: 2 }}
              >
                {loading ? '⏳ Creating…' : '🚀 Create Account'}
              </button>
            </div>
          </form>
        )}

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login">Sign in here</Link>
        </p>
      </div>
    </main>
  )
}

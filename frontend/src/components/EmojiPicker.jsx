import './EmojiPicker.css'

// A curated set of memorable, visually distinct emojis organized by category
const EMOJI_CATEGORIES = [
  {
    name: 'Animals',
    emojis: ['🦊', '🐼', '🐸', '🦁', '🐙', '🦋', '🐬', '🦄', '🐺', '🦉'],
  },
  {
    name: 'Food',
    emojis: ['🍕', '🍩', '🌮', '🍣', '🎂', '🍦', '🥝', '🍓', '🌶️', '🧁'],
  },
  {
    name: 'Nature',
    emojis: ['🌈', '⚡', '🔥', '❄️', '🌸', '🍀', '🌊', '☀️', '🌙', '⭐'],
  },
  {
    name: 'Objects',
    emojis: ['🎸', '🎯', '🔮', '💎', '🚀', '🎪', '🏆', '🎭', '🧩', '🎨'],
  },
  {
    name: 'Faces',
    emojis: ['😎', '🤩', '🥳', '😈', '🤖', '👻', '🎃', '🤡', '😻', '🦸'],
  },
]

/**
 * EmojiPicker
 * Props:
 *  - sequence: string[]  — current selected emoji sequence (up to 4)
 *  - onChange: (seq: string[]) => void
 *  - maxLength: number (default 4)
 *  - disabled: boolean
 */
export default function EmojiPicker({ sequence = [], onChange, maxLength = 4, disabled = false }) {
  const handleEmojiClick = (emoji) => {
    if (disabled) return
    if (sequence.length >= maxLength) return
    onChange([...sequence, emoji])
  }

  const handleRemoveLast = () => {
    if (disabled) return
    onChange(sequence.slice(0, -1))
  }

  const handleClear = () => {
    if (disabled) return
    onChange([])
  }

  return (
    <div className={`emoji-picker ${disabled ? 'emoji-picker--disabled' : ''}`}>
      {/* Sequence display */}
      <div className="emoji-sequence">
        {Array.from({ length: maxLength }).map((_, i) => (
          <div
            key={i}
            className={`emoji-slot ${sequence[i] ? 'emoji-slot--filled' : 'emoji-slot--empty'}`}
          >
            {sequence[i] ? (
              <span className="emoji-slot__emoji">{sequence[i]}</span>
            ) : (
              <span className="emoji-slot__placeholder">{i + 1}</span>
            )}
          </div>
        ))}
      </div>

      {/* Progress indicator */}
      <div className="emoji-progress">
        <div
          className="emoji-progress__bar"
          style={{ width: `${(sequence.length / maxLength) * 100}%` }}
        />
      </div>
      <p className="emoji-progress__label">
        {sequence.length === 0
          ? 'Choose 4 emojis for your secret sequence'
          : sequence.length < maxLength
          ? `${maxLength - sequence.length} more to go…`
          : '✅ Sequence complete!'}
      </p>

      {/* Category grid */}
      {EMOJI_CATEGORIES.map((cat) => (
        <div key={cat.name} className="emoji-category">
          <h4 className="emoji-category__name">{cat.name}</h4>
          <div className="emoji-grid">
            {cat.emojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className={`emoji-btn ${sequence.includes(emoji) && sequence.filter(e => e === emoji).length >= 1 ? 'emoji-btn--used' : ''}`}
                onClick={() => handleEmojiClick(emoji)}
                disabled={disabled || sequence.length >= maxLength}
                title={emoji}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* Controls */}
      <div className="emoji-controls">
        <button
          type="button"
          className="emoji-control-btn"
          onClick={handleRemoveLast}
          disabled={disabled || sequence.length === 0}
        >
          ⌫ Undo
        </button>
        <button
          type="button"
          className="emoji-control-btn emoji-control-btn--danger"
          onClick={handleClear}
          disabled={disabled || sequence.length === 0}
        >
          🗑️ Clear
        </button>
      </div>
    </div>
  )
}

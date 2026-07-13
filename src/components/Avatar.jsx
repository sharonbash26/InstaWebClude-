// Simple avatar: shows the user's image, or a colored initial fallback.
export default function Avatar({ url, username, size = 32 }) {
  const letter = (username || '?').charAt(0).toUpperCase()
  const style = { width: size, height: size }

  if (url) {
    return (
      <img
        src={url}
        alt={username || 'avatar'}
        style={style}
        className="rounded-full object-cover border border-insta-border"
      />
    )
  }

  return (
    <div
      style={style}
      className="rounded-full bg-gradient-to-tr from-purple-500 to-pink-500
        text-white flex items-center justify-center font-semibold"
    >
      {letter}
    </div>
  )
}

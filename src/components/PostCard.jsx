import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { likePost, unlikePost, addComment } from '../lib/api'
import Avatar from './Avatar'

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`
  return `${Math.floor(diff / 86400)}d`
}

export default function PostCard({ post }) {
  const { user } = useAuth()

  const [likes, setLikes] = useState(post.likes || [])
  const [comments, setComments] = useState(post.comments || [])
  const [commentText, setCommentText] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  const liked = likes.some((l) => l.user_id === user.id)

  async function toggleLike() {
    // Optimistic update, revert on error.
    const prev = likes
    if (liked) {
      setLikes(likes.filter((l) => l.user_id !== user.id))
      try {
        await unlikePost(post.id, user.id)
      } catch {
        setLikes(prev)
      }
    } else {
      setLikes([...likes, { user_id: user.id }])
      try {
        await likePost(post.id, user.id)
      } catch {
        setLikes(prev)
      }
    }
  }

  async function submitComment(e) {
    e.preventDefault()
    const text = commentText.trim()
    if (!text) return
    setBusy(true)
    try {
      const newComment = await addComment(post.id, user.id, text)
      setComments([...comments, newComment])
      setCommentText('')
    } catch (err) {
      console.error(err)
    } finally {
      setBusy(false)
    }
  }

  async function sharePost() {
    const url = `${window.location.origin}/?post=${post.id}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard may be blocked; fall back to a prompt.
      window.prompt('Copy this link:', url)
    }
  }

  const author = post.author || {}

  return (
    <article className="card mb-6 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <Link to={`/profile/${author.username}`}>
          <Avatar url={author.avatar_url} username={author.username} size={36} />
        </Link>
        <Link to={`/profile/${author.username}`} className="font-semibold text-sm">
          {author.username || 'unknown'}
        </Link>
        <span className="text-insta-gray text-xs ml-auto">
          {timeAgo(post.created_at)}
        </span>
      </div>

      {/* Media */}
      <div className="bg-black">
        {post.media_type === 'video' ? (
          <video src={post.media_url} controls className="w-full max-h-[600px]" />
        ) : (
          <img
            src={post.media_url}
            alt={post.caption || 'post'}
            className="w-full max-h-[600px] object-contain"
          />
        )}
      </div>

      {/* Actions */}
      <div className="px-4 pt-3 flex items-center gap-4">
        <button onClick={toggleLike} className="text-2xl leading-none" title="Like">
          {liked ? '❤️' : '🤍'}
        </button>
        <button
          onClick={sharePost}
          className="text-xl leading-none"
          title="Copy link"
        >
          🔗
        </button>
        {copied && <span className="text-xs text-green-600">Link copied!</span>}
      </div>

      {/* Like count */}
      <div className="px-4 pt-2 text-sm font-semibold">
        {likes.length} {likes.length === 1 ? 'like' : 'likes'}
      </div>

      {/* Caption */}
      {post.caption && (
        <div className="px-4 pt-1 text-sm">
          <span className="font-semibold mr-2">{author.username}</span>
          {post.caption}
        </div>
      )}

      {/* Comments */}
      <div className="px-4 pt-2 space-y-1">
        {comments.map((c) => (
          <div key={c.id} className="text-sm">
            <Link
              to={`/profile/${c.author?.username}`}
              className="font-semibold mr-2"
            >
              {c.author?.username || 'user'}
            </Link>
            {c.content}
          </div>
        ))}
      </div>

      {/* Add comment */}
      <form
        onSubmit={submitComment}
        className="flex items-center gap-2 px-4 py-3 mt-2 border-t border-insta-border"
      >
        <input
          className="flex-1 text-sm focus:outline-none bg-transparent"
          placeholder="Add a comment…"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
        />
        <button
          type="submit"
          disabled={busy || !commentText.trim()}
          className="text-insta-blue font-semibold text-sm disabled:opacity-40"
        >
          Post
        </button>
      </form>
    </article>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  likePost,
  unlikePost,
  addComment,
  sharePost,
  unsharePost,
} from '../lib/api'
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
  const [shares, setShares] = useState(post.shares || [])
  const [comments, setComments] = useState(post.comments || [])
  const [commentText, setCommentText] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  const liked = likes.some((l) => l.user_id === user.id)
  const shared = shares.some((s) => s.user_id === user.id)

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

  async function toggleShare() {
    // Repost to / remove from your own feed. Optimistic, revert on error.
    const prev = shares
    if (shared) {
      setShares(shares.filter((s) => s.user_id !== user.id))
      try {
        await unsharePost(post.id, user.id)
      } catch {
        setShares(prev)
      }
    } else {
      setShares([...shares, { user_id: user.id }])
      try {
        await sharePost(post.id, user.id)
      } catch {
        setShares(prev)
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

  async function copyLink() {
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
      {/* Repost attribution banner */}
      {post.sharedBy && (
        <div className="px-4 pt-2 text-xs text-insta-gray flex items-center gap-1">
          <span>🔁</span>
          <span>
            <span className="font-semibold">{post.sharedBy}</span> shared this
          </span>
        </div>
      )}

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
          onClick={toggleShare}
          className={`text-xl leading-none ${shared ? '' : 'grayscale opacity-60'}`}
          title={shared ? 'Remove from your feed' : 'Share to your feed'}
        >
          🔁
        </button>
        <button
          onClick={copyLink}
          className="text-xl leading-none opacity-70 hover:opacity-100"
          title="Copy link"
        >
          🔗
        </button>
        {copied && <span className="text-xs text-green-600">Link copied!</span>}
      </div>

      {/* Like + share counts */}
      <div className="px-4 pt-2 text-sm font-semibold flex gap-3">
        <span>
          {likes.length} {likes.length === 1 ? 'like' : 'likes'}
        </span>
        {shares.length > 0 && (
          <span className="text-insta-gray font-normal">
            {shares.length} {shares.length === 1 ? 'share' : 'shares'}
          </span>
        )}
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

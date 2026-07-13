import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { getUserFeed } from '../lib/api'
import Avatar from '../components/Avatar'
import PostCard from '../components/PostCard'

const PAGE = 12 // thumbnails revealed per "page" for infinite scroll

// A user's page = Instagram-style 3-column grid of their posts (own + shared).
// Clicking a thumbnail opens the full post. Home feed is unaffected by this page.
export default function Profile() {
  const { username } = useParams()
  const [profile, setProfile] = useState(null)
  const [feed, setFeed] = useState([])
  const [visible, setVisible] = useState(PAGE)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [openPost, setOpenPost] = useState(null)
  const sentinelRef = useRef(null)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setNotFound(false)
      setVisible(PAGE)
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single()
      if (!active) return
      if (!prof) {
        setNotFound(true)
        setLoading(false)
        return
      }
      setProfile(prof)
      const items = await getUserFeed(prof.id, prof.username)
      if (!active) return
      setFeed(items)
      setLoading(false)
    }
    load()
    return () => {
      active = false
    }
  }, [username])

  // Infinite scroll: reveal more thumbnails when the sentinel enters view.
  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setVisible((v) => (v < feed.length ? v + PAGE : v))
      }
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [feed, loading])

  if (loading) return <p className="text-center text-insta-gray py-10">Loading…</p>
  if (notFound)
    return <p className="text-center text-insta-gray py-10">User not found.</p>

  const ownCount = feed.filter((p) => !p.sharedBy).length
  const sharedCount = feed.length - ownCount
  const shown = feed.slice(0, visible)

  return (
    <div>
      {/* Profile header */}
      <div className="flex items-center gap-6 mb-8">
        <Avatar url={profile.avatar_url} username={profile.username} size={80} />
        <div>
          <h1 className="text-xl font-semibold">{profile.username}</h1>
          {profile.full_name && (
            <p className="text-insta-gray text-sm">{profile.full_name}</p>
          )}
          {profile.bio && <p className="text-sm mt-1">{profile.bio}</p>}
          <p className="text-sm mt-2">
            <span className="font-semibold">{ownCount}</span> posts
            {sharedCount > 0 && (
              <span className="text-insta-gray">
                {'  ·  '}
                <span className="font-semibold text-black">{sharedCount}</span> shared
              </span>
            )}
          </p>
        </div>
      </div>

      {/* 3-column grid of square thumbnails */}
      {feed.length === 0 ? (
        <p className="text-center text-insta-gray py-10">Nothing here yet.</p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-1">
            {shown.map((post) => (
              <button
                key={`${post.sharedBy || 'own'}-${post.id}`}
                onClick={() => setOpenPost(post)}
                className="relative aspect-square bg-black overflow-hidden group"
              >
                {post.media_type === 'video' ? (
                  <video
                    src={post.media_url}
                    className="w-full h-full object-cover"
                    muted
                  />
                ) : (
                  <img
                    src={post.media_url}
                    alt={post.caption || 'post'}
                    className="w-full h-full object-cover group-hover:opacity-90 transition"
                  />
                )}
                {post.sharedBy && (
                  <span
                    className="absolute top-1 right-1 text-xs bg-black/60 text-white
                      rounded px-1"
                    title="Shared"
                  >
                    🔁
                  </span>
                )}
              </button>
            ))}
          </div>
          {/* Sentinel for infinite scroll */}
          {visible < feed.length && (
            <div ref={sentinelRef} className="py-6 text-center text-insta-gray text-sm">
              Loading more…
            </div>
          )}
        </>
      )}

      {/* Post modal */}
      {openPost && (
        <div
          className="fixed inset-0 z-40 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setOpenPost(null)}
        >
          <div
            className="w-full max-w-xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <button
                onClick={() => setOpenPost(null)}
                className="text-white text-2xl leading-none"
                title="Close"
              >
                ✕
              </button>
            </div>
            <PostCard post={openPost} />
          </div>
        </div>
      )}
    </div>
  )
}

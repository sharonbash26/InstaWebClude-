import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { getUserFeed } from '../lib/api'
import Avatar from '../components/Avatar'
import PostCard from '../components/PostCard'

// A user's page = their personal feed: own posts + posts they've shared (reposts).
// Phase B will add follower/following counts and a follow button.
export default function Profile() {
  const { username } = useParams()
  const [profile, setProfile] = useState(null)
  const [feed, setFeed] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setNotFound(false)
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

  if (loading) return <p className="text-center text-insta-gray py-10">Loading…</p>
  if (notFound)
    return <p className="text-center text-insta-gray py-10">User not found.</p>

  const ownCount = feed.filter((p) => !p.sharedBy).length
  const sharedCount = feed.length - ownCount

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

      {/* Personal feed */}
      {feed.length === 0 ? (
        <p className="text-center text-insta-gray py-10">Nothing here yet.</p>
      ) : (
        <div className="max-w-xl mx-auto">
          {feed.map((post) => (
            <PostCard key={`${post.sharedBy || 'own'}-${post.id}`} post={post} />
          ))}
        </div>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { getPostsByUser } from '../lib/api'
import Avatar from '../components/Avatar'

// Phase A: basic profile with the user's posts grid.
// Phase B will add follower/following counts and a follow button.
export default function Profile() {
  const { username } = useParams()
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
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
      const userPosts = await getPostsByUser(prof.id)
      if (!active) return
      setPosts(userPosts)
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

  return (
    <div>
      <div className="flex items-center gap-6 mb-8">
        <Avatar url={profile.avatar_url} username={profile.username} size={80} />
        <div>
          <h1 className="text-xl font-semibold">{profile.username}</h1>
          {profile.full_name && (
            <p className="text-insta-gray text-sm">{profile.full_name}</p>
          )}
          {profile.bio && <p className="text-sm mt-1">{profile.bio}</p>}
          <p className="text-sm mt-2 font-semibold">{posts.length} posts</p>
        </div>
      </div>

      {posts.length === 0 ? (
        <p className="text-center text-insta-gray py-10">No posts yet.</p>
      ) : (
        <div className="grid grid-cols-3 gap-1">
          {posts.map((p) => (
            <div key={p.id} className="aspect-square bg-black overflow-hidden">
              {p.media_type === 'video' ? (
                <video src={p.media_url} className="w-full h-full object-cover" />
              ) : (
                <img
                  src={p.media_url}
                  alt={p.caption || 'post'}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

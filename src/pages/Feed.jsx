import { useEffect, useState, useCallback } from 'react'
import { getFeed } from '../lib/api'
import PostCard from '../components/PostCard'

export default function Feed() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await getFeed()
      setPosts(data)
    } catch (err) {
      setError(err.message || 'Failed to load feed.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    // Refetch when a new post is created via the navbar modal.
    const handler = () => load()
    window.addEventListener('post-created', handler)
    return () => window.removeEventListener('post-created', handler)
  }, [load])

  if (loading) {
    return <p className="text-center text-insta-gray py-10">Loading feed…</p>
  }

  if (error) {
    return <p className="text-center text-red-500 py-10">{error}</p>
  }

  if (posts.length === 0) {
    return (
      <div className="text-center text-insta-gray py-16">
        <p className="text-lg font-semibold mb-1">No posts yet</p>
        <p className="text-sm">Use “+ New Post” to share your first photo.</p>
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  )
}

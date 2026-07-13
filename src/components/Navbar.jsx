import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import CreatePostModal from './CreatePostModal'

export default function Navbar() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [showCreate, setShowCreate] = useState(false)

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  return (
    <>
      <header className="sticky top-0 z-20 bg-white border-b border-insta-border">
        <nav className="max-w-3xl mx-auto flex items-center justify-between px-4 h-14">
          <Link to="/" className="text-xl font-bold tracking-tight">
            InstaWebClude
          </Link>

          <div className="flex items-center gap-4 text-sm">
            <Link to="/" className="hover:text-insta-blue" title="Home">
              Home
            </Link>
            <Link to="/explore" className="hover:text-insta-blue" title="Explore">
              Explore
            </Link>
            <Link to="/messages" className="hover:text-insta-blue" title="Messages">
              Messages
            </Link>
            <button
              onClick={() => setShowCreate(true)}
              className="btn-primary py-1.5 px-3 text-sm"
            >
              + New Post
            </button>
            <Link
              to={profile ? `/profile/${profile.username}` : '/'}
              title="Profile"
              className="flex items-center"
            >
              <Avatar url={profile?.avatar_url} username={profile?.username} size={28} />
            </Link>
            <button
              onClick={handleSignOut}
              className="text-insta-gray hover:text-black"
              title="Log out"
            >
              Log out
            </button>
          </div>
        </nav>
      </header>

      {showCreate && (
        <CreatePostModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false)
            // Notify the feed (if mounted) to refetch.
            window.dispatchEvent(new CustomEvent('post-created'))
            navigate('/')
          }}
        />
      )}
    </>
  )
}

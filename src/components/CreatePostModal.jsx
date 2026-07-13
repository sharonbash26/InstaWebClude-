import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { uploadMedia, createPost } from '../lib/api'

export default function CreatePostModal({ onClose, onCreated }) {
  const { user } = useAuth()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [caption, setCaption] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function handleFile(e) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!file) {
      setError('Please choose an image or video.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const mediaType = file.type.startsWith('video') ? 'video' : 'image'
      const mediaUrl = await uploadMedia(user.id, file)
      await createPost({ userId: user.id, mediaUrl, mediaType, caption })
      onCreated?.()
    } catch (err) {
      setError(err.message || 'Upload failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-30 bg-black/50 flex items-center justify-center px-4"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Create new post</h2>
          <button onClick={onClose} className="text-insta-gray hover:text-black">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {preview ? (
            <div className="rounded-lg overflow-hidden border border-insta-border">
              {file?.type.startsWith('video') ? (
                <video src={preview} controls className="w-full max-h-72" />
              ) : (
                <img src={preview} alt="preview" className="w-full max-h-72 object-cover" />
              )}
            </div>
          ) : (
            <label
              className="flex flex-col items-center justify-center h-40 border-2
                border-dashed border-insta-border rounded-lg cursor-pointer
                text-insta-gray hover:bg-gray-50"
            >
              <span className="text-sm">Click to choose an image or video</span>
              <input
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={handleFile}
              />
            </label>
          )}

          {preview && (
            <label className="block">
              <span className="text-sm text-insta-gray">Change file</span>
              <input
                type="file"
                accept="image/*,video/*"
                className="block text-sm mt-1"
                onChange={handleFile}
              />
            </label>
          )}

          <textarea
            className="input-field resize-none"
            rows={3}
            placeholder="Write a caption…"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? 'Sharing…' : 'Share'}
          </button>
        </form>
      </div>
    </div>
  )
}

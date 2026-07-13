import { useEffect, useRef, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'
import { getAllProfiles, getMessagesWith, sendMessage } from '../lib/api'
import Avatar from '../components/Avatar'

export default function Messages() {
  const { user } = useAuth()
  const [users, setUsers] = useState([])
  const [active, setActive] = useState(null) // the other user
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  // Load the list of people to chat with.
  useEffect(() => {
    if (!user) return
    getAllProfiles(user.id).then(setUsers).catch(console.error)
  }, [user])

  // Load history + subscribe to realtime inserts for the active conversation.
  useEffect(() => {
    if (!user || !active) return
    let cancelled = false

    getMessagesWith(user.id, active.id)
      .then((m) => !cancelled && setMessages(m))
      .catch(console.error)

    const channel = supabase
      .channel(`chat:${user.id}:${active.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const msg = payload.new
          // Only append messages that belong to this conversation.
          const inThisChat =
            (msg.sender_id === user.id && msg.receiver_id === active.id) ||
            (msg.sender_id === active.id && msg.receiver_id === user.id)
          if (!inThisChat) return
          setMessages((prev) =>
            prev.some((p) => p.id === msg.id) ? prev : [...prev, msg]
          )
        }
      )
      .subscribe()

    return () => {
      cancelled = true
      supabase.removeChannel(channel)
    }
  }, [user, active])

  // Auto-scroll to newest message.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body || !active) return
    setSending(true)
    setText('')
    try {
      const msg = await sendMessage(user.id, active.id, body)
      // Optimistically append (realtime may also deliver it; we de-dupe by id).
      setMessages((prev) =>
        prev.some((p) => p.id === msg.id) ? prev : [...prev, msg]
      )
    } catch (err) {
      console.error(err)
      setText(body)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="card overflow-hidden" style={{ height: '70vh' }}>
      <div className="flex h-full">
        {/* Conversation list */}
        <aside className="w-1/3 border-r border-insta-border overflow-y-auto">
          <h2 className="px-4 py-3 font-semibold border-b border-insta-border">
            Messages
          </h2>
          {users.length === 0 ? (
            <p className="p-4 text-sm text-insta-gray">No other users yet.</p>
          ) : (
            users.map((u) => (
              <button
                key={u.id}
                onClick={() => setActive(u)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left
                  hover:bg-gray-50 ${
                    active?.id === u.id ? 'bg-gray-100' : ''
                  }`}
              >
                <Avatar url={u.avatar_url} username={u.username} size={40} />
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">
                    {u.username}
                  </div>
                  {u.full_name && (
                    <div className="text-xs text-insta-gray truncate">
                      {u.full_name}
                    </div>
                  )}
                </div>
              </button>
            ))
          )}
        </aside>

        {/* Thread */}
        <section className="flex-1 flex flex-col">
          {!active ? (
            <div className="flex-1 flex items-center justify-center text-insta-gray">
              Select a user to start chatting.
            </div>
          ) : (
            <>
              <header className="flex items-center gap-3 px-4 py-3 border-b border-insta-border">
                <Avatar
                  url={active.avatar_url}
                  username={active.username}
                  size={32}
                />
                <span className="font-semibold text-sm">{active.username}</span>
              </header>

              <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-insta-bg">
                {messages.map((m) => {
                  const mine = m.sender_id === user.id
                  return (
                    <div
                      key={m.id}
                      className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] px-3 py-2 rounded-2xl text-sm ${
                          mine
                            ? 'bg-insta-blue text-white rounded-br-sm'
                            : 'bg-white border border-insta-border rounded-bl-sm'
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  )
                })}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 p-3 border-t border-insta-border"
              >
                <input
                  className="input-field"
                  placeholder={`Message ${active.username}…`}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn-primary py-2 px-4"
                  disabled={sending || !text.trim()}
                >
                  Send
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

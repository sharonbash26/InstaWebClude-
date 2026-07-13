import { supabase } from '../supabaseClient'

// ---------- POSTS ----------

// Reusable select: a post joined with its author, likes, shares, and comments.
const POST_SELECT = `
  id, media_url, media_type, caption, created_at,
  author:profiles!posts_user_id_fkey ( id, username, avatar_url, full_name ),
  likes ( user_id ),
  shares ( user_id ),
  comments ( id, content, created_at, user_id,
    author:profiles!comments_user_id_fkey ( id, username, avatar_url ) )
`

// Fetch posts newest-first for the global home feed.
export async function getFeed() {
  const { data, error } = await supabase
    .from('posts')
    .select(POST_SELECT)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// A user's own page/feed: their own posts + posts they've shared (reposted),
// merged and sorted newest-first. Shared items carry `sharedBy` for attribution.
export async function getUserFeed(userId, username) {
  const [ownRes, sharedRes] = await Promise.all([
    supabase
      .from('posts')
      .select(POST_SELECT)
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('shares')
      .select(`created_at, post:posts!shares_post_id_fkey ( ${POST_SELECT} )`)
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
  ])
  if (ownRes.error) throw ownRes.error
  if (sharedRes.error) throw sharedRes.error

  const own = (ownRes.data || []).map((p) => ({
    ...p,
    sharedBy: null,
    feedTime: p.created_at,
  }))
  const shared = (sharedRes.data || [])
    .filter((s) => s.post)
    .map((s) => ({ ...s.post, sharedBy: username, feedTime: s.created_at }))

  return [...own, ...shared].sort(
    (a, b) => new Date(b.feedTime) - new Date(a.feedTime)
  )
}

export async function createPost({ userId, mediaUrl, mediaType, caption }) {
  const { data, error } = await supabase
    .from('posts')
    .insert({ user_id: userId, media_url: mediaUrl, media_type: mediaType, caption })
    .select()
    .single()
  if (error) throw error
  return data
}

// Upload a file to the "media" storage bucket and return its public URL.
export async function uploadMedia(userId, file) {
  const ext = file.name.split('.').pop()
  const path = `${userId}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('media').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (error) throw error
  const { data } = supabase.storage.from('media').getPublicUrl(path)
  return data.publicUrl
}

// ---------- LIKES ----------

export async function likePost(postId, userId) {
  const { error } = await supabase
    .from('likes')
    .insert({ post_id: postId, user_id: userId })
  if (error) throw error
}

export async function unlikePost(postId, userId) {
  const { error } = await supabase
    .from('likes')
    .delete()
    .eq('post_id', postId)
    .eq('user_id', userId)
  if (error) throw error
}

// ---------- MESSAGES (1-on-1 chat) ----------

// All other users you can start a chat with.
export async function getAllProfiles(exceptUserId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, full_name, avatar_url')
    .neq('id', exceptUserId)
    .order('username', { ascending: true })
  if (error) throw error
  return data
}

// Full conversation between me and another user, oldest-first.
export async function getMessagesWith(myId, otherId) {
  const { data, error } = await supabase
    .from('messages')
    .select('id, sender_id, receiver_id, content, created_at')
    .or(
      `and(sender_id.eq.${myId},receiver_id.eq.${otherId}),` +
        `and(sender_id.eq.${otherId},receiver_id.eq.${myId})`
    )
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function sendMessage(senderId, receiverId, content) {
  const { data, error } = await supabase
    .from('messages')
    .insert({ sender_id: senderId, receiver_id: receiverId, content })
    .select('id, sender_id, receiver_id, content, created_at')
    .single()
  if (error) throw error
  return data
}

// ---------- SHARES (repost to your own feed) ----------

export async function sharePost(postId, userId) {
  const { error } = await supabase
    .from('shares')
    .insert({ post_id: postId, user_id: userId })
  if (error) throw error
}

export async function unsharePost(postId, userId) {
  const { error } = await supabase
    .from('shares')
    .delete()
    .eq('post_id', postId)
    .eq('user_id', userId)
  if (error) throw error
}

// ---------- COMMENTS ----------

export async function addComment(postId, userId, content) {
  const { data, error } = await supabase
    .from('comments')
    .insert({ post_id: postId, user_id: userId, content })
    .select(
      `id, content, created_at, user_id,
       author:profiles!comments_user_id_fkey ( id, username, avatar_url )`
    )
    .single()
  if (error) throw error
  return data
}

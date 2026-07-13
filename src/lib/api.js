import { supabase } from '../supabaseClient'

// ---------- POSTS ----------

// Fetch posts newest-first, joined with author profile, like count, and comments.
export async function getFeed() {
  const { data, error } = await supabase
    .from('posts')
    .select(
      `id, media_url, media_type, caption, created_at,
       author:profiles!posts_user_id_fkey ( id, username, avatar_url, full_name ),
       likes ( user_id ),
       comments ( id, content, created_at, user_id,
         author:profiles!comments_user_id_fkey ( id, username, avatar_url ) )`
    )
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function getPostsByUser(userId) {
  const { data, error } = await supabase
    .from('posts')
    .select('id, media_url, media_type, caption, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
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

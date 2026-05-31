import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'
import PostCard from '../components/PostCard'
import type { Post } from '../types'

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState('')

  const loadPosts = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.getPosts()
      setPosts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPosts()
  }, [loadPosts])

  const handlePost = async () => {
    if (!content.trim()) return
    setPosting(true)
    setError('')
    try {
      const newPost = await api.createPost(content.trim())
      setPosts((prev) => [newPost, ...prev])
      setContent('')
    } catch (err) {
      setError(err instanceof Error ? err.message : '发布失败')
    } finally {
      setPosting(false)
    }
  }

  const updatePost = (updated: Post) => {
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
  }

  return (
    <div>
      <section className="border-b border-gray-100 bg-surface p-4 sm:p-5">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="今天发生了什么？"
          rows={3}
          maxLength={2000}
          className="w-full resize-none rounded-2xl border border-gray-100 bg-bg px-4 py-3 text-[15px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-gray-400">{content.length}/2000</span>
          <button
            type="button"
            onClick={handlePost}
            disabled={posting || !content.trim()}
            className="rounded-full bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
          >
            {posting ? '发布中...' : '发布'}
          </button>
        </div>
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
      </section>

      <section className="bg-surface">
        {loading ? (
          <p className="py-12 text-center text-gray-400">加载动态...</p>
        ) : posts.length === 0 ? (
          <p className="py-12 text-center text-gray-400">还没有动态，发第一条碎碎念吧</p>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} onUpdate={updatePost} />)
        )}
      </section>
    </div>
  )
}

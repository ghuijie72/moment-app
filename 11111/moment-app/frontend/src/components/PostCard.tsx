import { Heart, MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { api } from '../api/client'
import type { Comment, Post } from '../types'
import Avatar from './Avatar'

function formatTime(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const diff = (now.getTime() - d.getTime()) / 1000
  if (diff < 60) return '刚刚'
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`
  if (diff < 604800) return `${Math.floor(diff / 86400)} 天前`
  return d.toLocaleDateString('zh-CN')
}

interface PostCardProps {
  post: Post
  onUpdate: (post: Post) => void
}

export default function PostCard({ post, onUpdate }: PostCardProps) {
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [commentText, setCommentText] = useState('')
  const [loadingComments, setLoadingComments] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleLike = async () => {
    const res = await api.toggleLike(post.id)
    onUpdate({ ...post, is_liked: res.liked, like_count: res.like_count })
  }

  const loadComments = async () => {
    setLoadingComments(true)
    try {
      const data = await api.getComments(post.id)
      setComments(data)
    } finally {
      setLoadingComments(false)
    }
  }

  const toggleComments = async () => {
    if (!showComments) await loadComments()
    setShowComments((v) => !v)
  }

  const submitComment = async () => {
    if (!commentText.trim()) return
    setSubmitting(true)
    try {
      const c = await api.addComment(post.id, commentText.trim())
      setComments((prev) => [...prev, c])
      setCommentText('')
      onUpdate({ ...post, comment_count: post.comment_count + 1 })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <article className="border-b border-gray-100 px-4 py-4 last:border-b-0 sm:px-5">
      <div className="flex gap-3">
        <Avatar username={post.user.username} avatarUrl={post.user.avatar_url} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-gray-900">{post.user.username}</span>
            <span className="text-xs text-gray-400">{formatTime(post.created_at)}</span>
          </div>
          <p className="mt-1 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-gray-800">
            {post.content}
          </p>
          <div className="mt-3 flex items-center gap-5 text-sm text-gray-500">
            <button
              type="button"
              onClick={handleLike}
              className={`inline-flex items-center gap-1.5 transition hover:text-primary ${post.is_liked ? 'text-red-500' : ''}`}
            >
              <Heart className={`h-4 w-4 ${post.is_liked ? 'fill-current' : ''}`} />
              <span>点赞 {post.like_count}</span>
            </button>
            <button
              type="button"
              onClick={toggleComments}
              className="inline-flex items-center gap-1.5 transition hover:text-primary"
            >
              <MessageCircle className="h-4 w-4" />
              <span>评论 {post.comment_count}</span>
            </button>
          </div>

          {showComments && (
            <div className="mt-4 rounded-2xl bg-bg p-3">
              {loadingComments ? (
                <p className="text-sm text-gray-400">加载评论...</p>
              ) : comments.length === 0 ? (
                <p className="text-sm text-gray-400">暂无评论，来说第一句吧</p>
              ) : (
                <ul className="space-y-3">
                  {comments.map((c) => (
                    <li key={c.id} className="flex gap-2 text-sm">
                      <span className="font-medium text-gray-800">{c.user.username}</span>
                      <span className="text-gray-600">{c.content}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex gap-2">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="写评论..."
                  className="flex-1 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm outline-none focus:border-primary"
                  onKeyDown={(e) => e.key === 'Enter' && submitComment()}
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={submitComment}
                  className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50"
                >
                  发送
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

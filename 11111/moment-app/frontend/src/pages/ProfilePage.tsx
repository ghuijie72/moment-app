import { ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { api, fetchMyPosts } from '../api/client'
import Avatar from '../components/Avatar'
import PostCard from '../components/PostCard'
import { useAuth } from '../contexts/AuthContext'
import type { Post, UserProfile } from '../types'

function MenuItem({
  label,
  badge,
  onClick,
}: {
  label: string
  badge?: string
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[15px] text-gray-800 hover:bg-gray-50"
    >
      <span>
        {label}
        {badge && <span className="ml-2 text-xs text-gray-400">{badge}</span>}
      </span>
      <ChevronRight className="h-4 w-4 text-gray-300" />
    </button>
  )
}

export default function ProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [p, ps] = await Promise.all([api.myProfile(), fetchMyPosts(user.id)])
      setProfile(p)
      setPosts(ps)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  const updatePost = (updated: Post) => {
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
  }

  if (loading || !profile) {
    return <p className="py-12 text-center text-gray-400">加载中...</p>
  }

  return (
    <div className="pb-4">
      <section className="bg-surface p-5">
        <div className="flex items-center gap-4">
          <Avatar username={profile.username} avatarUrl={profile.avatar_url} size="lg" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">{profile.username}</h2>
            <p className="mt-2 text-sm text-gray-500">
              动态 {profile.post_count} &nbsp;|&nbsp; 点赞 {profile.like_received_count}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-3 space-y-3 px-4">
        <div className="overflow-hidden rounded-2xl bg-surface shadow-sm">
          <MenuItem label="我的动态" />
        </div>
        <div className="overflow-hidden rounded-2xl bg-surface shadow-sm divide-y divide-gray-50">
          <MenuItem label="相册" badge="预留" />
          <MenuItem label="收藏" badge="预留" />
          <MenuItem label="设置" />
        </div>
      </section>

      <section className="mt-5 px-4">
        <h3 className="mb-2 px-1 text-sm font-semibold text-gray-700">最新动态</h3>
        <div className="overflow-hidden rounded-2xl bg-surface shadow-sm">
          {posts.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-400">你还没有发布过动态</p>
          ) : (
            posts.map((post) => <PostCard key={post.id} post={post} onUpdate={updatePost} />)
          )}
        </div>
      </section>
    </div>
  )
}

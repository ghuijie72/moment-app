import type { Comment, Post, User, UserProfile } from '../types'

const API_BASE = import.meta.env.VITE_API_BASE ?? '/api/v1'

export function getToken(): string | null {
  return localStorage.getItem('token')
}

export function setToken(token: string) {
  localStorage.setItem('token', token)
}

export function clearToken() {
  localStorage.removeItem('token')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] ?? 'application/json'
  } else {
    delete headers['Content-Type']
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

  if (!res.ok) {
    let detail = 'Request failed'
    try {
      const err = await res.json()
      detail = err.detail ?? detail
      if (Array.isArray(detail)) {
        detail = detail.map((d: { msg: string }) => d.msg).join(', ')
      }
    } catch {
      /* ignore */
    }
    throw new Error(typeof detail === 'string' ? detail : 'Request failed')
  }

  if (res.status === 204) return undefined as T
  return res.json()
}

export const api = {
  register: (data: { username: string; email: string; password: string }) =>
    request<User>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  login: (username: string, password: string) => {
    const form = new FormData()
    form.append('username', username)
    form.append('password', password)
    return request<{ access_token: string }>('/auth/login', { method: 'POST', body: form })
  },

  me: () => request<User>('/auth/me'),
  logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),

  getPosts: () => request<Post[]>('/posts'),
  createPost: (content: string) =>
    request<Post>('/posts', { method: 'POST', body: JSON.stringify({ content }) }),

  toggleLike: (postId: number) =>
    request<{ liked: boolean; like_count: number }>(`/posts/${postId}/like`, { method: 'POST' }),

  getComments: (postId: number) => request<Comment[]>(`/posts/${postId}/comments`),

  addComment: (postId: number, content: string) =>
    request<Comment>(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  myProfile: () => request<UserProfile>('/users/me/profile'),
}

export async function fetchMyPosts(userId: number) {
  return request<Post[]>(`/users/${userId}/posts`)
}

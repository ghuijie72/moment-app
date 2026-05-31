export interface User {
  id: number
  username: string
  email: string
  avatar_url: string | null
  created_at: string
}

export interface UserProfile extends User {
  post_count: number
  like_received_count: number
}

export interface PostAuthor {
  id: number
  username: string
  avatar_url: string | null
}

export interface Post {
  id: number
  content: string
  created_at: string
  user: PostAuthor
  like_count: number
  comment_count: number
  is_liked: boolean
}

export interface Comment {
  id: number
  content: string
  created_at: string
  user: PostAuthor
}

export interface TokenResponse {
  access_token: string
  token_type: string
}

function initials(name: string) {
  return name.slice(0, 1).toUpperCase()
}

interface AvatarProps {
  username: string
  avatarUrl?: string | null
  size?: 'sm' | 'md' | 'lg'
}

const sizes = {
  sm: 'h-9 w-9 text-sm',
  md: 'h-11 w-11 text-base',
  lg: 'h-20 w-20 text-2xl',
}

export default function Avatar({ username, avatarUrl, size = 'md' }: AvatarProps) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={username}
        className={`${sizes[size]} shrink-0 rounded-full object-cover ring-2 ring-white`}
      />
    )
  }

  return (
    <div
      className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-white ring-2 ring-white`}
    >
      {initials(username)}
    </div>
  )
}

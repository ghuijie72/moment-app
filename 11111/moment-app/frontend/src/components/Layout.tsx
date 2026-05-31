import { Link, Outlet, useLocation } from 'react-router-dom'
import { Home, User } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-bg pb-20">
      <header className="sticky top-0 z-10 border-b border-gray-100 bg-surface/95 px-4 py-3 backdrop-blur sm:px-5">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900">今日碎碎念</h1>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-gray-500 sm:inline">@{user?.username}</span>
            <button
              type="button"
              onClick={logout}
              className="rounded-full px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100"
            >
              退出
            </button>
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-10 border-t border-gray-100 bg-surface">
        <div className="mx-auto flex max-w-lg">
          <Link
            to="/"
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs ${
              location.pathname === '/' ? 'text-primary' : 'text-gray-400'
            }`}
          >
            <Home className="h-5 w-5" />
            首页
          </Link>
          <Link
            to="/profile"
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs ${
              location.pathname === '/profile' ? 'text-primary' : 'text-gray-400'
            }`}
          >
            <User className="h-5 w-5" />
            我的
          </Link>
        </div>
      </nav>
    </div>
  )
}

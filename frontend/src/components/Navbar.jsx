import { useAuth } from '../context/AuthContext'
import { Bell, Search, User as UserIcon } from 'lucide-react'

export default function Navbar() {
    const { user } = useAuth()

    if (!user) return null

    return (
        <header className="h-16 border-b border-border bg-bg-secondary flex items-center justify-between px-8 sticky top-0 z-10 backdrop-blur-md bg-opacity-80">
            <div className="relative w-96 group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary group-focus-within:text-accent-purple transition-colors" />
                <input
                    type="text"
                    placeholder="Search books, authors, or genres..."
                    className="input-field pl-10 h-10 w-full"
                />
            </div>

            <div className="flex items-center gap-6">
                <button className="relative p-2 text-text-secondary hover:text-text-primary hover:bg-bg-card-hover rounded-full transition-all">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-bg-secondary"></span>
                </button>

                <div className="flex items-center gap-3 pl-4 border-l border-border">
                    <div className="text-right">
                        <p className="text-sm font-semibold text-text-primary">{user.full_name || user.username}</p>
                        <p className="text-xs text-text-secondary">Reader</p>
                    </div>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center border-2 border-border shadow-md overflow-hidden" style={{ background: 'linear-gradient(135deg, #00e5ff, #ff00cc)', boxShadow: '0 0 12px rgba(0,229,255,0.3)' }}>
                        {user.avatar_url ? (
                            <img
                                src={user.avatar_url}
                                alt="Profile"
                                className="w-full h-full object-cover"
                            />
                        ) : user.username ? (
                            <img
                                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                                alt="Profile"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <UserIcon className="text-black w-5 h-5" />
                        )}
                    </div>
                </div>
            </div>
        </header>
    )
}

import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
    BarChart3,
    Smile,
    BookOpen,
    MessageSquare,
    User,
    LogOut,
    Library,
    Mic
} from 'lucide-react'

export default function Sidebar() {
    const { pathname } = useLocation()
    const { logout, user } = useAuth()

    const links = [
        { to: '/dashboard', icon: BarChart3, label: 'Dashboard' },
        { to: '/emotion', icon: Smile, label: 'Face Analysis' },
        { to: '/review', icon: MessageSquare, label: 'Review AI' },
        { to: '/voice', icon: Mic, label: 'Voice Analysis' },
        { to: '/recommendations', icon: BookOpen, label: 'Books for You' },
        { to: '/profile', icon: User, label: 'My Profile' },
    ]

    if (!user) return null

    return (
        <aside className="w-64 bg-secondary border-r border-border h-screen sticky top-0 flex flex-col">
            <div className="p-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg" style={{ background: '#00e5ff', boxShadow: '0 0 16px rgba(0,229,255,0.5)' }}>
                    <Library className="text-[#0a0f1c] w-6 h-6" />
                </div>
                <span className="font-extrabold text-xl tracking-tight" style={{ background: 'linear-gradient(to right, #00e5ff, #ff00cc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    LibraryInsight
                </span>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-2">
                {links.map((link) => {
                    const Icon = link.icon
                    const isActive = pathname === link.to
                    return (
                        <Link
                            key={link.to}
                            to={link.to}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                                ? 'shadow-lg font-bold'
                                : 'text-text-secondary hover:bg-bg-card-hover hover:text-white'
                                }`}
                            style={isActive ? { background: '#00e5ff', color: '#0a0f1c', boxShadow: '0 0 15px rgba(0,229,255,0.4)' } : {}}
                        >
                            <Icon className={`w-5 h-5 ${isActive ? 'text-[#0a0f1c]' : 'group-hover:text-accent-cyan transition-colors'}`} style={!isActive ? { color: 'var(--text-secondary)' } : {}} />
                            <span className="font-medium">{link.label}</span>
                        </Link>
                    )
                })}
            </nav>

            <div className="p-4 border-t border-border">
                <button
                    onClick={logout}
                    className="flex items-center gap-3 w-full px-4 py-3 text-text-secondary hover:text-error hover:bg-error/10 rounded-xl transition-all"
                >
                    <LogOut className="w-5 h-5" />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </aside>
    )
}

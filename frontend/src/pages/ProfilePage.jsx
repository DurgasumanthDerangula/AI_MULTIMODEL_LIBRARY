import { useState, useEffect, useRef } from 'react'
import {
    User,
    Mail,
    Settings,
    Shield,
    BookOpen,
    Trash2,
    Download,
    Calendar,
    Star,
    Library,
    Camera
} from 'lucide-react'
import { getReadingHistory, deleteReadingHistory, getMe, updateProfile, uploadAvatar } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-toastify'

export default function ProfilePage() {
    const { setUser: setGlobalUser } = useAuth()
    const [user, setUser] = useState(null)
    const [history, setHistory] = useState([])
    const [loading, setLoading] = useState(true)
    const [isEditing, setIsEditing] = useState(false)
    const [editForm, setEditForm] = useState({ full_name: '', username: '' })
    const [saving, setSaving] = useState(false)

    const fetchData = async () => {
        try {
            const [userRes, historyRes] = await Promise.all([
                getMe(),
                getReadingHistory()
            ])
            setUser(userRes.data)
            setHistory(historyRes.data.history)
            setEditForm({ full_name: userRes.data.full_name || '', username: userRes.data.username || '' })
        } catch (err) {
            toast.error('Failed to load profile data')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleDelete = async (id) => {
        try {
            await deleteReadingHistory(id)
            setHistory(history.filter(item => item.id !== id))
            toast.success('Removed from history')
        } catch (err) {
            toast.error('Failed to delete item')
        }
    }

    const handleEditSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            const res = await updateProfile(editForm)
            setUser(res.data)
            setGlobalUser(res.data) // Update context user
            setIsEditing(false)
            toast.success('Profile updated successfully!')
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Failed to update profile')
        } finally {
            setSaving(false)
        }
    }

    const exportPDF = () => {
        toast.info('Export to PDF functionality would typically use html2pdf.js here.')
        window.print()
    }

    const fileInputRef = useRef(null)

    const handleFileChange = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        const formData = new FormData()
        formData.append('file', file)

        const id = toast.loading("Uploading profile picture...")
        try {
            const res = await uploadAvatar(formData)
            setUser(res.data)
            setGlobalUser(res.data)
            toast.update(id, { render: "Profile picture updated!", type: "success", isLoading: false, autoClose: 3000 })
        } catch (err) {
            toast.update(id, { render: "Failed to upload image", type: "error", isLoading: false, autoClose: 3000 })
        }
    }

    if (loading) return (
        <div className="h-[calc(100vh-64px)] flex items-center justify-center">
            <div className="spinner"></div>
        </div>
    )

    return (
        <div className="page-container space-y-8 animate-fade-in pb-12">
            <header className="section-header flex justify-between items-end">
                <div>
                    <h1>My Profile</h1>
                    <p>Managed your account settings and reading history.</p>
                </div>
                <button onClick={exportPDF} className="btn-secondary">
                    <Download className="w-4 h-4" /> Export Data
                </button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="space-y-6">
                    <div className="glass-card p-8 flex flex-col items-center text-center">
                        <div
                            className="relative w-24 h-24 rounded-full bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center border-4 border-bg-secondary shadow-xl mb-6 shadow-purple-900/20 overflow-hidden cursor-pointer group"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {user?.avatar_url ? (
                                <img
                                    src={user.avatar_url}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            ) : user?.username ? (
                                <img
                                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <User className="text-white w-12 h-12" />
                            )}
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera className="text-white w-6 h-6" />
                            </div>
                        </div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                            accept="image/*"
                        />
                        <h3 className="text-2xl font-black text-text-primary">{user?.full_name || user?.username}</h3>
                        <p className="text-text-secondary font-medium mt-1">@{user?.username}</p>

                        <div className="w-full mt-8 space-y-3">
                            <div className="flex items-center gap-3 p-3 bg-bg-secondary rounded-xl border border-border">
                                <Mail className="w-4 h-4 text-accent-purple" />
                                <span className="text-sm truncate">{user?.email}</span>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-bg-secondary rounded-xl border border-border">
                                <Calendar className="w-4 h-4 text-accent-blue" />
                                <span className="text-sm">Joined {new Date(user?.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-bg-secondary rounded-xl border border-border">
                                <Shield className="w-4 h-4 text-accent-teal" />
                                <span className="text-sm">Standard Account</span>
                            </div>
                        </div>

                        {isEditing ? (
                            <form onSubmit={handleEditSubmit} className="w-full mt-6 space-y-4 text-left animate-fade-in">
                                <div>
                                    <label className="text-xs font-semibold text-text-secondary ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={editForm.full_name}
                                        onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                                        className="input-field mt-1"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-text-secondary ml-1">Username</label>
                                    <input
                                        type="text"
                                        value={editForm.username}
                                        onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                                        className="input-field mt-1"
                                    />
                                </div>
                                <div className="flex gap-2 pt-2">
                                    <button type="button" onClick={() => setIsEditing(false)} className="btn-secondary flex-1 py-2 text-sm">Cancel</button>
                                    <button type="submit" disabled={saving} className="btn-primary flex-1 py-2 text-sm">
                                        {saving ? 'Saving...' : 'Save'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <button onClick={() => setIsEditing(true)} className="btn-secondary w-full mt-8" style={{ border: '1px solid #00e5ff', color: '#00e5ff', boxShadow: 'inset 0 0 0 rgba(0,229,255,0), 0 0 8px rgba(0,229,255,0.2)' }} onMouseOver={(e) => { e.currentTarget.style.boxShadow = 'inset 0 0 10px rgba(0,229,255,0.2), 0 0 15px rgba(0,229,255,0.4)'; e.currentTarget.style.backgroundColor = 'rgba(0,229,255,0.05)' }} onMouseOut={(e) => { e.currentTarget.style.boxShadow = 'inset 0 0 0 rgba(0,229,255,0), 0 0 8px rgba(0,229,255,0.2)'; e.currentTarget.style.backgroundColor = 'transparent' }}>
                                <Settings className="w-4 h-4" /> Edit Profile
                            </button>
                        )}
                    </div>

                    <div className="glass-card p-6">
                        <h4 className="text-sm font-bold uppercase tracking-widest text-text-secondary mb-4">Reading Stats</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-bg-secondary p-4 rounded-xl border border-border">
                                <p className="text-2xl font-black text-accent-purple">{history.length}</p>
                                <p className="text-[10px] uppercase font-bold text-text-secondary">Books Read</p>
                            </div>
                            <div className="bg-bg-secondary p-4 rounded-xl border border-border">
                                <p className="text-2xl font-black text-accent-blue">5.0</p>
                                <p className="text-[10px] uppercase font-bold text-text-secondary">Avg Rating</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <div className="glass-card p-8">
                        <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
                            <BookOpen className="w-6 h-6 text-accent-purple" />
                            Reading History
                        </h2>

                        <div className="space-y-4">
                            {history.length > 0 ? history.map((item) => (
                                <div key={item.id} className="p-5 rounded-2xl bg-bg-secondary border border-border flex items-center gap-6 group hover:border-accent-purple/30 transition-all">
                                    <div className="w-12 h-16 bg-accent-purple/10 rounded flex items-center justify-center flex-shrink-0">
                                        <Library className="w-6 h-6 text-accent-purple" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-text-primary text-lg truncate">{item.title}</h4>
                                        <p className="text-sm text-text-secondary font-medium mb-1">by {item.author}</p>
                                        <div className="flex items-center gap-4 mt-2">
                                            <span className="badge badge-purple px-2 py-0">{item.genre}</span>
                                            <div className="flex items-center gap-1 text-accent-amber">
                                                <Star className="w-3 h-3 fill-current" />
                                                <span className="text-[10px] font-bold">{item.rating || '5.0'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right hidden sm:block">
                                        <p className="text-xs text-text-secondary font-medium">{new Date(item.read_date).toLocaleDateString()}</p>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(item.id)}
                                        className="p-3 text-text-secondary hover:text-error hover:bg-error/10 rounded-xl transition-all"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            )) : (
                                <div className="py-20 text-center flex flex-col items-center">
                                    <Library className="w-16 h-16 mb-4 opacity-10" />
                                    <p className="text-text-secondary italic">Your reading history is empty. Time to start a book!</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

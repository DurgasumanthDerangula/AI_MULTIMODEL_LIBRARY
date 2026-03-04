import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-toastify'
import { LogIn, Mail, Lock, Library } from 'lucide-react'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const { login } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            await login({ email, password })
            toast.success('Welcome back!')
            navigate('/dashboard')
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Login failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-bg-primary flex items-center justify-center p-6" style={{ background: 'radial-gradient(ellipse 80% 60% at 80% 0%, rgba(0,229,255,0.10) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 20% 100%, rgba(255,0,204,0.08) 0%, transparent 60%), var(--bg-primary)' }}>
            <div className="w-full max-w-md animate-fade-in">
                <div className="text-center mb-10">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl mx-auto mb-6 animate-float" style={{ background: '#00e5ff', boxShadow: '0 0 30px rgba(0,229,255,0.5), 0 0 60px rgba(0,229,255,0.2)' }}>
                        <Library className="text-[#0a0f1c] w-10 h-10" />
                    </div>
                    <h1 className="text-4xl font-black mb-2 tracking-tight">Login</h1>
                    <p className="text-text-secondary">Welcome back to Multi-Modal Library</p>
                </div>

                <form onSubmit={handleSubmit} className="glass-card p-8 space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-text-secondary ml-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-field pl-11"
                                placeholder="name@example.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-text-secondary ml-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-field pl-11"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full py-3 h-12 flex items-center justify-center"
                    >
                        {loading ? <div className="spinner w-5 h-5 border-2 border-white/30 border-t-white"></div> : <><LogIn className="w-5 h-5" /> Sign In</>}
                    </button>
                </form>

                <p className="text-center mt-8 text-text-secondary">
                    Don't have an account? <Link to="/register" className="font-bold hover:underline" style={{ color: '#00e5ff', textShadow: '0 0 8px rgba(0,229,255,0.5)' }}>Create one</Link>
                </p>
            </div>
        </div>
    )
}

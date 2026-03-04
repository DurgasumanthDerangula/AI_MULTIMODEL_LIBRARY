import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-toastify'
import { UserPlus, Mail, Lock, User, Library } from 'lucide-react'

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        full_name: ''
    })
    const [loading, setLoading] = useState(false)
    const { register } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            await register(formData)
            toast.success('Account created successfully!')
            navigate('/dashboard')
        } catch (err) {
            const detail = err.response?.data?.detail;
            const message = Array.isArray(detail) ? detail[0].msg : (detail || 'Registration failed');
            toast.error(message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-bg-primary flex items-center justify-center p-6 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-blue-900/20 via-bg-primary to-bg-primary">
            <div className="w-full max-w-md animate-fade-in">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-accent-blue rounded-2xl flex items-center justify-center shadow-xl shadow-blue-900/30 mx-auto mb-6 animate-float">
                        <Library className="text-white w-10 h-10" />
                    </div>
                    <h1 className="text-4xl font-black mb-2 tracking-tight">Join Us</h1>
                    <p className="text-text-secondary">Start your personalized reading journey</p>
                </div>

                <form onSubmit={handleSubmit} className="glass-card p-8 space-y-5">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-text-secondary ml-1">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                            <input
                                type="text"
                                required
                                value={formData.full_name}
                                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                className="input-field pl-11"
                                placeholder="John Doe"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-text-secondary ml-1">Username</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                            <input
                                type="text"
                                required
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                className="input-field pl-11"
                                placeholder="johndoe123"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-text-secondary ml-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
                            <input
                                type="email"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className="input-field pl-11"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full py-3 h-12 flex items-center justify-center bg-gradient-to-r from-accent-blue to-accent-purple"
                    >
                        {loading ? <div className="spinner w-5 h-5 border-2 border-white/30 border-t-white"></div> : <><UserPlus className="w-5 h-5" /> Sign Up</>}
                    </button>
                </form>

                <p className="text-center mt-6 text-text-secondary">
                    Already have an account? <Link to="/login" className="text-accent-blue font-bold hover:underline">Sign In</Link>
                </p>
            </div>
        </div>
    )
}

import { Link } from 'react-router-dom'
import { Library } from 'lucide-react'

export default function WelcomePage() {
    return (
        <div className="min-h-screen bg-bg-primary flex flex-col font-sans" style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 120%, rgba(0,229,255,0.05) 0%, transparent 60%), var(--bg-primary)' }}>

            {/* Header */}
            <header className="px-8 py-6 flex justify-between items-center w-full max-w-7xl mx-auto">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-lg" style={{ background: '#00e5ff', boxShadow: '0 0 12px rgba(0,229,255,0.4)' }}>
                        <Library className="text-[#0a0f1c] w-5 h-5" />
                    </div>
                    <span className="font-extrabold text-2xl tracking-tight" style={{ color: '#00e5ff', textShadow: '0 0 10px rgba(0,229,255,0.3)' }}>
                        LibraryInsight
                    </span>
                </div>

                <div className="flex gap-4">
                    <Link to="/login" className="px-6 py-2 rounded-lg font-semibold transition-all duration-300" style={{ border: '1px solid #00e5ff', color: '#00e5ff', boxShadow: 'inset 0 0 0 rgba(0,229,255,0), 0 0 8px rgba(0,229,255,0.2)' }} onMouseOver={(e) => { e.currentTarget.style.boxShadow = 'inset 0 0 10px rgba(0,229,255,0.2), 0 0 15px rgba(0,229,255,0.4)'; e.currentTarget.style.backgroundColor = 'rgba(0,229,255,0.05)' }} onMouseOut={(e) => { e.currentTarget.style.boxShadow = 'inset 0 0 0 rgba(0,229,255,0), 0 0 8px rgba(0,229,255,0.2)'; e.currentTarget.style.backgroundColor = 'transparent' }}>
                        Login
                    </Link>
                    <Link to="/register" className="px-6 py-2 rounded-lg font-semibold transition-all duration-300" style={{ border: '1px solid #00e5ff', color: '#00e5ff', boxShadow: 'inset 0 0 0 rgba(0,229,255,0), 0 0 8px rgba(0,229,255,0.2)' }} onMouseOver={(e) => { e.currentTarget.style.boxShadow = 'inset 0 0 10px rgba(0,229,255,0.2), 0 0 15px rgba(0,229,255,0.4)'; e.currentTarget.style.backgroundColor = 'rgba(0,229,255,0.05)' }} onMouseOut={(e) => { e.currentTarget.style.boxShadow = 'inset 0 0 0 rgba(0,229,255,0), 0 0 8px rgba(0,229,255,0.2)'; e.currentTarget.style.backgroundColor = 'transparent' }}>
                        Register
                    </Link>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex flex-col items-center justify-center text-center px-6 mt-[-5vh]">
                <div className="max-w-4xl space-y-8 animate-fade-in">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight" style={{ color: '#00e5ff', textShadow: '0 0 20px rgba(0,229,255,0.4)' }}>
                        AI-Powered Smart Library Recommendation System
                    </h1>

                    <p className="text-xl md:text-2xl text-[#e2f0ff] font-medium mx-auto max-w-3xl leading-relaxed mt-6">
                        Welcome to our Smart Library System, where AI understands your mood, interests, and reading habits to recommend the perfect books for you.
                    </p>
                </div>
            </main>

        </div>
    )
}

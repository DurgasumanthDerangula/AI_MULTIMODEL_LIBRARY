import { useState, useEffect } from 'react'
import {
    Sparkles,
    BookOpen,
    User,
    ArrowRight,
    Library,
    Bookmark,
    ChevronRight,
    TrendingUp,
    Smile
} from 'lucide-react'
import { getQuickRecommendations, addReadingHistory } from '../services/api'
import { toast } from 'react-toastify'

const BookCard = ({ book, onAdd }) => (
    <div className="glass-card group flex flex-col h-full animate-fade-in overflow-hidden relative">
        <div className="h-48 w-full relative overflow-hidden">
            <img
                src={`https://picsum.photos/seed/${encodeURIComponent(book.title)}/400/300`}
                alt={book.title}
                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
            />
            {/* Dark overlay for contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1c] to-transparent opacity-80"></div>

            <div className="absolute top-4 right-4 bg-accent-purple text-white text-[10px] font-black px-2 py-1 rounded-sm shadow-lg z-10" style={{ boxShadow: '0 0 10px rgba(0,229,255,0.4)', background: 'var(--accent-cyan)', color: '#0a0f1c' }}>
                {(book.similarity_score * 100).toFixed(0)}% MATCH
            </div>
        </div>

        <div className="p-6 flex-1 flex flex-col">
            <div className="flex items-start justify-between gap-4 mb-2">
                <h3 className="font-bold text-lg text-text-primary leading-tight group-hover:text-accent-purple transition-colors">{book.title}</h3>
            </div>
            <p className="text-sm text-text-secondary font-medium mb-4">by {book.author}</p>

            <div className="flex flex-wrap gap-2 mb-6">
                <span className="badge badge-purple">{book.genre}</span>
                {book.tags?.slice(0, 2).map(tag => (
                    <span key={tag} className="badge badge-neutral text-[10px]">{tag}</span>
                ))}
            </div>

            <p className="text-sm text-text-secondary line-clamp-3 leading-relaxed mb-6">
                {book.description}
            </p>

            <div className="mt-auto pt-6 border-t border-border flex items-center justify-between">
                <button
                    onClick={() => onAdd(book)}
                    className="btn-secondary py-2 px-4 text-xs font-bold"
                >
                    <Bookmark className="w-3.5 h-3.5" /> Mark as Read
                </button>
                <button className="p-2 text-text-secondary hover:text-accent-purple transition-all">
                    <ArrowRight className="w-5 h-5" />
                </button>
            </div>
        </div>
    </div>
)

export default function RecommendationsPage() {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    const fetchRecs = () => {
        setLoading(true)
        getQuickRecommendations()
            .then(res => setData(res.data))
            .catch(() => toast.error('Failed to get recommendations'))
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        fetchRecs()
    }, [])

    const handleMarkAsRead = async (book) => {
        try {
            await addReadingHistory({
                title: book.title || 'Unknown Title',
                author: book.author || 'Unknown Author',
                genre: book.genre || 'General',
                rating: 5.0,
                notes: `Recommended based on my ${data?.emotion_used || 'mood'}`
            })
            toast.success(`'${book.title}' added to reading history!`)
        } catch (err) {
            console.error('Add to history error:', err?.response?.data || err.message)
            toast.error('Failed to add to history. Please try again.')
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
                    <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-5 h-5 text-accent-amber animate-pulse" />
                        <span className="text-xs font-black text-accent-amber uppercase tracking-widest">Personalized Strategy</span>
                    </div>
                    <h1>Books for You</h1>
                    <p>Based on your latest {data?.emotion_used && <span className="text-accent-purple font-bold">emotion ({data.emotion_used})</span>} and {data?.topics_used?.length > 0 && <span className="text-accent-blue font-bold">interests</span>}.</p>
                </div>
                <button onClick={fetchRecs} className="btn-secondary h-12">
                    <TrendingUp className="w-5 h-5" /> Refresh Recs
                </button>
            </header>

            {(!data?.recommendations || data.recommendations.length === 0) ? (
                <div className="glass-card p-12 text-center text-text-secondary border-dashed flex flex-col items-center">
                    <Library className="w-16 h-16 mb-6 opacity-20" />
                    <p className="text-xl font-bold text-text-primary mb-2">Not enough data for AI yet</p>
                    <p className="max-w-md mx-auto leading-relaxed">
                        Go to <span className="text-accent-purple font-bold">Face Analysis</span> and <span className="text-accent-blue font-bold">Review AI</span> first to help our engine understand your current interests.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                    {data.recommendations.map((book) => (
                        <BookCard key={book.title} book={book} onAdd={handleMarkAsRead} />
                    ))}
                </div>
            )}

            <div className="glass-card p-8 mt-12 overflow-hidden relative">
                <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8">
                    <div className="w-20 h-20 bg-accent-purple/20 rounded-2xl flex items-center justify-center text-accent-purple flex-shrink-0">
                        <TrendingUp className="w-10 h-10" />
                    </div>
                    <div className="flex-1 text-center lg:text-left">
                        <h3 className="text-2xl font-black mb-2 leading-tight">Insight into the Algorithm</h3>
                        <p className="text-text-secondary leading-relaxed max-w-2xl">
                            Our system uses <span className="text-accent-purple font-semibold">Content-Based Filtering</span> powered by <span className="text-accent-blue font-semibold">TF-IDF Vectorization</span> and <span className="text-white font-semibold">Cosine Similarity</span>.
                            It maps your detected facial emotion to genre moods and combines them with keywords extracted from your text reviews and reading history.
                        </p>
                    </div>
                    <button className="btn-primary whitespace-nowrap">View Detailed Logic</button>
                </div>
                <Library className="absolute -right-12 -bottom-12 w-64 h-64 text-border opacity-5 rotate-12" />
            </div>
        </div>
    )
}

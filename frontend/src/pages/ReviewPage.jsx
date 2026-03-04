import { useState, useEffect } from 'react'
import {
    MessageSquare,
    Send,
    Tag,
    History,
    ChevronRight,
    BrainCircuit,
    FileText,
    Clock
} from 'lucide-react'
import { analyzeReview, getReviewHistory } from '../services/api'
import { toast } from 'react-toastify'

const TopicChip = ({ text, color }) => (
    <div className={`px-4 py-2 rounded-xl flex items-center gap-2 border bg-opacity-5 ${color} border-current`}>
        <Tag className="w-4 h-4" />
        <span className="text-sm font-bold uppercase tracking-wider">{text}</span>
    </div>
)

export default function ReviewPage() {
    const [text, setText] = useState('')
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState(null)
    const [history, setHistory] = useState([])

    const fetchHistory = () => {
        getReviewHistory().then(res => setHistory(res.data.history))
    }

    useEffect(() => {
        fetchHistory()
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (text.length < 10) {
            toast.warn('Please enter at least 10 characters')
            return
        }

        setLoading(true)
        try {
            const res = await analyzeReview(text)
            setResult(res.data)
            toast.success('Analysis complete!')
            fetchHistory()
        } catch (err) {
            toast.error('NLP processing failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="page-container space-y-8 animate-fade-in pb-12">
            <header className="section-header">
                <h1>Review AI</h1>
                <p>Tell us what you've been reading! Our AI will extract topics, sentiment, and key themes.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <form onSubmit={handleSubmit} className="glass-card p-8">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <MessageSquare className="w-5 h-5 text-accent-blue" />
                                Write Your Review
                            </h2>
                            <span className="text-xs font-mono text-text-secondary">{text.length} chars</span>
                        </div>

                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            className="input-field min-h-[250px] resize-none leading-relaxed p-6"
                            placeholder="Example: I just finished 'Project Hail Mary' by Andy Weir. It was an incredible sci-fi thriller with a lot of humor and scientific detail. The suspense kept me hooked until the very end..."
                        ></textarea>

                        <button
                            type="submit"
                            disabled={loading || text.length < 10}
                            className="btn-primary w-full mt-6 py-4 text-lg font-bold"
                        >
                            {loading ? (
                                <><BrainCircuit className="w-6 h-6 animate-spin" /> Thinking...</>
                            ) : (
                                <><Send className="w-5 h-5" /> Analyze Review</>
                            )}
                        </button>
                    </form>

                    <div className="glass-card p-6">
                        <h3 className="text-sm font-bold uppercase tracking-widest text-text-secondary mb-6 flex items-center gap-2">
                            <History className="w-4 h-4" />
                            Recent Reviews
                        </h3>
                        <div className="space-y-4">
                            {history.length > 0 ? history.map((review) => (
                                <div key={review.id} className="p-4 rounded-xl bg-bg-secondary border border-border hover:border-accent-blue/30 transition-all group flex items-start gap-4">
                                    <div className={`mt-1 p-2 rounded-lg ${review.sentiment === 'Positive' ? 'bg-success/10 text-success' :
                                            review.sentiment === 'Negative' ? 'bg-error/10 text-error' : 'bg-text-secondary/10 text-text-secondary'
                                        }`}>
                                        <FileText className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm text-text-primary line-clamp-2 leading-relaxed">{review.text}</p>
                                        <div className="mt-3 flex items-center gap-3">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${review.sentiment === 'Positive' ? 'bg-success/10 text-success' : 'bg-text-secondary/10 text-text-secondary'
                                                }`}>
                                                {review.sentiment}
                                            </span>
                                            <span className="text-[10px] text-text-secondary font-medium">
                                                {new Date(review.timestamp).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-border group-hover:text-accent-blue self-center" />
                                </div>
                            )) : (
                                <p className="text-text-secondary text-sm italic py-4">No reviews yet.</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="h-full">
                    {result ? (
                        <div className="glass-card p-8 space-y-8 animate-fade-in gradient-border h-full">
                            <div>
                                <h3 className="text-sm font-bold uppercase tracking-widest text-text-secondary mb-6">Sentiment Analysis</h3>
                                <div className="flex items-center gap-6">
                                    <div className={`w-20 h-20 rounded-2xl flex items-center justify-center font-black text-3xl shadow-lg border ${result.sentiment === 'Positive' ? 'bg-success/10 text-success border-success/30 shadow-success/10' :
                                            result.sentiment === 'Negative' ? 'bg-error/10 text-error border-error/30 shadow-error/10' :
                                                'bg-text-secondary/10 text-text-secondary border-border shadow-black/10'
                                        }`}>
                                        {result.sentiment === 'Positive' ? '+' : result.sentiment === 'Negative' ? '-' : '='}
                                    </div>
                                    <div>
                                        <h4 className={`text-3xl font-black ${result.sentiment === 'Positive' ? 'text-success' :
                                                result.sentiment === 'Negative' ? 'text-error' : 'text-text-secondary'
                                            }`}>
                                            {result.sentiment_label}
                                        </h4>
                                        <p className="text-text-secondary mt-1 max-w-xs leading-relaxed">
                                            Our NLP model indicates a {result.sentiment.toLowerCase()} emotional tone in your feedback.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-8 border-t border-border">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-text-secondary mb-6 flex items-center gap-2">
                                    <Tag className="w-4 h-4" /> Extracted Topics
                                </h3>
                                <div className="flex flex-wrap gap-3">
                                    {result.topics.map((topic, i) => (
                                        <TopicChip
                                            key={topic}
                                            text={topic}
                                            color={i === 0 ? 'text-accent-purple' : i === 1 ? 'text-accent-blue' : 'text-accent-teal'}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="pt-8 border-t border-border">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-text-secondary mb-6 flex items-center gap-2">
                                    <BrainCircuit className="w-4 h-4" /> Key Highlight Words
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {result.keywords.map((word) => (
                                        <span key={word} className="px-3 py-1.5 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary hover:border-accent-purple hover:text-accent-purple transition-all cursor-default">
                                            {word}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="mt-auto pt-8 border-t border-border flex items-center gap-4 text-xs text-text-secondary italic">
                                <Clock className="w-3 h-3" />
                                Analysis powered by TF-IDF + LDA Topic Modeling
                            </div>
                        </div>
                    ) : (
                        <div className="glass-card p-12 text-center flex flex-col items-center justify-center h-full text-text-secondary border-dashed">
                            <BrainCircuit className="w-20 h-20 mb-6 opacity-20" />
                            <h3 className="text-xl font-bold text-text-primary">Waiting for Input</h3>
                            <p className="max-w-xs mt-2 leading-relaxed">Write a few sentences about a book you've read recently to see the AI analysis here.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

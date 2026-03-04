import { useState, useRef, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import {
    Camera,
    Upload,
    Smile,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
    Image as ImageIcon
} from 'lucide-react'
import { analyzeEmotion, getEmotionHistory, getRecommendations } from '../services/api'
import { toast } from 'react-toastify'
import { useEffect } from 'react'
import { Book, Star as StarIcon, ArrowRight } from 'lucide-react'

const EMOTION_EMOJIS = {
    happy: '😊',
    sad: '😢',
    angry: '😠',
    neutral: '😐',
    surprise: '😲',
    fear: '😨',
    disgust: '🤢',
    confused: '🤔',
    stressed: '😫',
    calm: '😌'
}

export default function EmotionPage() {
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState(null)
    const [history, setHistory] = useState([])
    const [isCamera, setIsCamera] = useState(false)
    const videoRef = useRef(null)
    const recRef = useRef(null)
    const [preview, setPreview] = useState(null)

    const fetchHistory = () => {
        getEmotionHistory().then(res => setHistory(res.data.history))
    }

    useEffect(() => {
        fetchHistory()
    }, [])

    const onDrop = useCallback(acceptedFiles => {
        const file = acceptedFiles[0]
        if (file) {
            setPreview(URL.createObjectURL(file))
            handleUpload(file)
        }
    }, [])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': [] },
        multiple: false
    })

    const [recommendations, setRecommendations] = useState([])
    const [recLoading, setRecLoading] = useState(false)

    const handleUpload = async (file) => {
        setLoading(true)
        setRecLoading(true)
        const formData = new FormData()
        formData.append('file', file)

        try {
            const res = await analyzeEmotion(formData)
            setResult(res.data)
            toast.success('Analysis complete!')
            fetchHistory()

            // Fetch recommendations based on emotion
            try {
                const recRes = await getRecommendations({ emotion: res.data.emotion })
                // api.js returns the full response object, so we need .data
                const books = recRes.data || []
                setRecommendations(books)
                console.log("Recommendations fetched:", books)

                // Auto-scroll to recommendations
                setTimeout(() => {
                    recRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }, 500)
            } catch (err) {
                console.error("Rec error:", err)
                toast.error('Failed to fetch recommendations')
            }
        } catch (err) {
            toast.error('Failed to analyze image')
        } finally {
            setLoading(false)
            setRecLoading(false)
        }
    }

    const startCamera = async () => {
        setIsCamera(true)
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true })
            if (videoRef.current) videoRef.current.srcObject = stream
        } catch (err) {
            toast.error('Could not access camera')
            setIsCamera(false)
        }
    }

    const capturePhoto = () => {
        const canvas = document.createElement('canvas')
        canvas.width = videoRef.current.videoWidth
        canvas.height = videoRef.current.videoHeight
        canvas.getContext('2d').drawImage(videoRef.current, 0, 0)

        canvas.toBlob((blob) => {
            const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' })
            setPreview(URL.createObjectURL(file))
            handleUpload(file)
            stopCamera()
        }, 'image/jpeg')
    }

    const stopCamera = () => {
        if (videoRef.current?.srcObject) {
            videoRef.current.srcObject.getTracks().forEach(track => track.stop())
        }
        setIsCamera(false)
    }

    return (
        <div className="page-container space-y-8 animate-fade-in pb-12">
            <header className="section-header">
                <h1>Face Analysis</h1>
                <p>Upload a photo or use your camera to detect your current mood.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div className="glass-card p-8 text-center">
                        {isCamera ? (
                            <div className="relative rounded-2xl overflow-hidden bg-black aspect-video flex items-center justify-center">
                                <video ref={videoRef} autoPlay className="w-full h-full object-cover" />
                                <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
                                    <button onClick={capturePhoto} className="btn-primary">
                                        <Camera className="w-5 h-5" /> Capture
                                    </button>
                                    <button onClick={stopCamera} className="btn-secondary">Cancel</button>
                                </div>
                            </div>
                        ) : (
                            <div
                                {...getRootProps()}
                                className={`border-2 border-dashed rounded-2xl p-12 transition-all cursor-pointer flex flex-col items-center justify-center gap-4 min-h-[300px] ${isDragActive ? 'border-accent-purple bg-accent-purple/5' : 'border-border hover:border-accent-purple hover:bg-bg-card-hover'
                                    }`}
                            >
                                <input {...getInputProps()} />
                                <div className="w-20 h-20 bg-accent-purple/10 rounded-full flex items-center justify-center text-accent-purple">
                                    <Upload className="w-10 h-10" />
                                </div>
                                <div>
                                    <p className="text-xl font-bold">Drag & drop image</p>
                                    <p className="text-text-secondary mt-1">or click to browse from files</p>
                                </div>
                            </div>
                        )}

                        <div className="mt-6 flex items-center justify-center gap-4">
                            <span className="text-text-secondary">or</span>
                            <button
                                onClick={isCamera ? stopCamera : startCamera}
                                className="btn-secondary"
                            >
                                <Camera className="w-5 h-5" /> {isCamera ? 'Close Camera' : 'Use Webcam'}
                            </button>
                        </div>
                    </div>

                    {preview && (
                        <div className="glass-card p-6 flex gap-6 items-center animate-fade-in">
                            <img src={preview} className="w-32 h-32 object-cover rounded-xl border border-border" alt="Preview" />
                            <div>
                                <p className="text-sm font-semibold text-text-secondary uppercase tracking-widest mb-1">Selected Image</p>
                                <h3 className="font-bold text-xl">Image for analysis</h3>
                                {loading && <div className="mt-2 flex items-center gap-2 text-accent-purple"><RefreshCw className="w-4 h-4 animate-spin" /> Processing...</div>}
                                {!loading && result && <div className="mt-2 flex items-center gap-2 text-success font-bold"><CheckCircle2 className="w-4 h-4" /> Analyzed Successfully</div>}
                            </div>
                        </div>
                    )}
                </div>

                <div>
                    {result ? (
                        <div className="glass-card p-8 space-y-8 h-full gradient-border">
                            <div className="text-center">
                                <span className="text-6xl mb-4 block animate-float">{EMOTION_EMOJIS[result.emotion] || '😐'}</span>
                                <h2 className="text-4xl font-black">{result.emotion.toUpperCase()}</h2>
                                <div className="mt-4 flex flex-col items-center">
                                    <div className="w-48 h-2 progress-bar mt-2">
                                        <div className="progress-fill" style={{ width: `${result.confidence * 100}%` }}></div>
                                    </div>
                                    <p className="text-sm font-bold text-text-secondary mt-2">Confidence Score: {(result.confidence * 100).toFixed(1)}%</p>
                                </div>
                            </div>

                            {result.reason && (
                                <div className="p-4 bg-accent-purple/5 rounded-2xl border border-accent-purple/10">
                                    <h4 className="text-xs font-bold uppercase tracking-widest text-accent-purple mb-2">Analysis Insight</h4>
                                    <p className="text-sm text-text-secondary leading-relaxed italic">"{result.reason}"</p>
                                </div>
                            )}

                            <div className="space-y-4 pt-4 border-t border-border">
                                <h4 className="text-sm font-bold uppercase tracking-widest text-text-secondary mb-4">Detailed Probabilities</h4>
                                {Object.entries(result.all_emotions).sort((a, b) => b[1] - a[1]).map(([emo, val]) => (
                                    <div key={emo} className="space-y-1.5">
                                        <div className="flex justify-between text-sm font-semibold">
                                            <span className="capitalize">{emo}</span>
                                            <span>{(val * 100).toFixed(1)}%</span>
                                        </div>
                                        <div className="h-1.5 bg-border rounded-full overflow-hidden">
                                            <div
                                                className={`h-full transition-all duration-1000 ${emo === result.emotion ? 'bg-accent-purple' : 'bg-accent-blue/40'}`}
                                                style={{ width: `${val * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="glass-card p-12 text-center flex flex-col items-center justify-center h-full text-text-secondary border-dashed">
                            <Smile className="w-20 h-20 mb-6 opacity-20" />
                            <h3 className="text-xl font-bold text-text-primary">Waiting for data...</h3>
                            <p className="max-w-xs mt-2">Your emotion results will appear here after you upload or capture a photo.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Recommendations Section */}
            {(recommendations.length > 0 || recLoading) && (
                <div ref={recRef} className="space-y-6 animate-fade-in-up pt-8 border-t border-border/50">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <h2 className="text-3xl font-black flex items-center gap-3">
                                <Book className="w-8 h-8 text-accent-blue" />
                                Books for your mood: <span className="text-accent-purple capitalize">{result?.emotion}</span>
                            </h2>
                            <p className="text-text-secondary">Based on your {result?.model?.toLowerCase()} profile</p>
                        </div>
                        {recLoading && <div className="spinner w-6 h-6"></div>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {recommendations.map((book, i) => (
                            <div
                                key={i}
                                className="glass-card group p-6 hover:translate-y-[-4px] transition-all duration-300 border-l-4 border-l-accent-purple"
                                style={{ animationDelay: `${i * 100}ms` }}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-3 bg-accent-blue/10 rounded-xl">
                                        <Book className="w-6 h-6 text-accent-blue" />
                                    </div>
                                    <div className="flex items-center gap-1 bg-accent-emerald/10 text-accent-emerald px-2 py-1 rounded-lg text-xs font-bold">
                                        <StarIcon className="w-3 h-3 fill-current" />
                                        {(book.similarity_score * 100).toFixed(0)}% Match
                                    </div>
                                </div>
                                <h3 className="font-bold text-xl mb-1 group-hover:text-accent-purple transition-colors">{book.title}</h3>
                                <p className="text-text-secondary text-sm mb-4">by {book.author}</p>
                                <p className="text-text-secondary text-sm line-clamp-3 mb-6 leading-relaxed italic">"{book.description}"</p>
                                <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
                                    <span className="badge badge-purple text-[10px]">{book.genre}</span>
                                    {book.tags?.slice(0, 2).map(tag => (
                                        <span key={tag} className="badge badge-blue text-[10px]">{tag}</span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

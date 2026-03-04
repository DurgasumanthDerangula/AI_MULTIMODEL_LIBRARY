import { useState, useRef, useEffect } from 'react'
import { Mic, Square, Play, Activity, BookOpen, AlertCircle } from 'lucide-react'
import { analyzeVoice, getRecommendations, addReadingHistory } from '../services/api'

export default function VoicePage() {
    const [isRecording, setIsRecording] = useState(false)
    const [audioUrl, setAudioUrl] = useState(null)
    const [isProcessing, setIsProcessing] = useState(false)
    const [analysisResult, setAnalysisResult] = useState(null)
    const [recommendations, setRecommendations] = useState([])
    const [loadingRecs, setLoadingRecs] = useState(false)
    const [recordingTime, setRecordingTime] = useState(0)

    const audioContextRef = useRef(null)
    const processorRef = useRef(null)
    const sourceRef = useRef(null)
    const pcmDataRef = useRef([])
    const streamRef = useRef(null)
    const timerRef = useRef(null)

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current)
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop())
            }
        }
    }, [])

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            streamRef.current = stream

            const AudioContext = window.AudioContext || window.webkitAudioContext
            audioContextRef.current = new AudioContext({ sampleRate: 16000 })

            if (audioContextRef.current.state === 'suspended') {
                await audioContextRef.current.resume()
            }

            sourceRef.current = audioContextRef.current.createMediaStreamSource(stream)
            processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1)
            pcmDataRef.current = []

            processorRef.current.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0)
                pcmDataRef.current.push(new Float32Array(inputData))
            }

            sourceRef.current.connect(processorRef.current)
            processorRef.current.connect(audioContextRef.current.destination)

            setIsRecording(true)
            setRecordingTime(0)
            setAudioUrl(null)
            setAnalysisResult(null)
            setRecommendations([])

            // Start timer
            timerRef.current = setInterval(() => {
                setRecordingTime(prev => {
                    if (prev >= 19) { // 20 second limit
                        stopRecording()
                        return 20
                    }
                    return prev + 1
                })
            }, 1000)

        } catch (error) {
            console.error('Error accessing microphone:', error)
            toast.error('Could not access microphone. Please check permissions.')
        }
    }

    const stopRecording = () => {
        if (timerRef.current) {
            clearInterval(timerRef.current)
            timerRef.current = null
        }

        setIsRecording(false)

        if (processorRef.current) {
            processorRef.current.disconnect()
            sourceRef.current.disconnect()
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop())
            streamRef.current = null
        }

        if (pcmDataRef.current.length > 0) {
            const wavBlob = encodeWAV(pcmDataRef.current, 16000)
            const url = URL.createObjectURL(wavBlob)
            setAudioUrl(url)
            handleAnalyzeVoice(wavBlob)
        }
    }

    const encodeWAV = (samples, sampleRate) => {
        // Flatten pcmData
        let totalLength = 0
        for (let i = 0; i < samples.length; i++) totalLength += samples[i].length
        let result = new Float32Array(totalLength)
        let offset = 0
        for (let i = 0; i < samples.length; i++) {
            result.set(samples[i], offset)
            offset += samples[i].length
        }

        const buffer = new ArrayBuffer(44 + result.length * 2)
        const view = new DataView(buffer)

        const writeString = (view, offset, string) => {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i))
            }
        }

        writeString(view, 0, 'RIFF')
        view.setUint32(4, 36 + result.length * 2, true)
        writeString(view, 8, 'WAVE')
        writeString(view, 12, 'fmt ')
        view.setUint32(16, 16, true)
        view.setUint16(20, 1, true)
        view.setUint16(22, 1, true)
        view.setUint32(24, sampleRate, true)
        view.setUint32(28, sampleRate * 2, true)
        view.setUint16(32, 2, true)
        view.setUint16(34, 16, true)
        writeString(view, 36, 'data')
        view.setUint32(40, result.length * 2, true)

        let index = 44
        for (let i = 0; i < result.length; i++) {
            let s = Math.max(-1, Math.min(1, result[i]))
            view.setInt16(index, s < 0 ? s * 0x8000 : s * 0x7FFF, true)
            index += 2
        }

        return new Blob([view], { type: 'audio/wav' })
    }

    const handleAnalyzeVoice = async (audioBlob) => {
        setIsProcessing(true)
        const formData = new FormData()
        formData.append('file', audioBlob, 'recording.wav')

        try {
            const response = await analyzeVoice(formData)
            setAnalysisResult(response.data)
            toast.success(response.data.message)

            // Automaticaly fetch internal recommendations based on emotion
            fetchRecommendations(response.data.emotion)
        } catch (error) {
            console.error('Analysis error:', error)
            toast.error(error.response?.data?.detail || 'Failed to analyze voice content')
        } finally {
            setIsProcessing(false)
        }
    }

    const fetchRecommendations = async (emotion) => {
        setLoadingRecs(true)
        try {
            const res = await getRecommendations({
                emotion: emotion.toLowerCase(),
                topics: [],
                keywords: []
            })
            setRecommendations(res.data)
        } catch (err) {
            toast.error("Failed to fetch custom recommendations.")
        } finally {
            setLoadingRecs(false)
        }
    }

    const handleMarkAsRead = async (book) => {
        try {
            await addReadingHistory({
                title: book.title,
                author: book.author,
                genre: book.genre,
                rating: 5.0,
                notes: `Recommended based on my voice analysis (${analysisResult?.emotion})`
            })
            toast.success(`'${book.title}' added to history!`)
        } catch (err) {
            toast.error("Failed to add to history")
        }
    }


    return (
        <div className="p-8 space-y-8 fade-in">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-accent-purple to-accent-cyan">
                    Voice Emotion Analysis
                </h1>
                <p className="text-text-secondary mt-3 max-w-2xl mx-auto">
                    Record a short summary (10-20s) of your reading experience. We'll analyze your speech and emotion to suggest your next book.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Recording Column */}
                <div className="glass-card hover-glow rounded-2xl p-8 flex flex-col items-center justify-center min-h-[400px]">
                    <div className="relative mb-8">
                        {isRecording && (
                            <div className="absolute -inset-4 bg-error opacity-20 rounded-full animate-ping"></div>
                        )}
                        <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 ${isRecording ? 'bg-error scale-110 shadow-[0_0_30px_rgba(255,77,109,0.5)]' : 'bg-bg-secondary border-2 border-border hover:border-accent-purple cursor-pointer'}`}
                            onClick={isRecording ? stopRecording : startRecording}
                        >
                            {isRecording ? (
                                <Square className="w-12 h-12 text-white" />
                            ) : (
                                <Mic className="w-12 h-12 text-accent-cyan" />
                            )}
                        </div>
                    </div>

                    <h3 className="text-xl font-semibold text-text-primary mb-2">
                        {isRecording ? `Recording... ${recordingTime}s` : 'Tap to Start Recording'}
                    </h3>

                    {isRecording && (
                        <div className="w-full max-w-xs h-2 bg-bg-secondary rounded-full mt-2 mb-4 overflow-hidden border border-border">
                            <div
                                className="h-full bg-accent-purple transition-all duration-500 linear"
                                style={{ width: `${(recordingTime / 30) * 100}%` }}
                            ></div>
                        </div>
                    )}

                    <p className="text-text-secondary text-sm mb-6 text-center">
                        {isRecording ? "Speak clearly. Limit: 20 seconds." : "Speak about how you feel about your recent books."}
                    </p>

                    {audioUrl && !isRecording && (
                        <div className="w-full max-w-md bg-bg-secondary p-4 rounded-xl border border-border mt-4 transition-all">
                            <div className="flex items-center gap-3 w-full">
                                <Play className="w-5 h-5 text-accent-purple shrink-0" />
                                <audio controls src={audioUrl} className="w-full h-10 outline-none" />
                            </div>
                        </div>
                    )}

                    {isProcessing && (
                        <div className="mt-8 flex flex-col items-center">
                            <Activity className="w-8 h-8 text-accent-cyan animate-pulse mb-3" />
                            <p className="text-accent-secondary animate-pulse text-sm font-medium tracking-wide">
                                ENCODING & ANALYZING VOICE...
                            </p>
                        </div>
                    )}
                </div>

                {/* Results Column */}
                <div className="glass-card rounded-2xl p-8 min-h-[400px] flex flex-col">
                    <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-accent-purple" />
                        Analysis Results
                    </h3>

                    {analysisResult ? (
                        <div className="space-y-6 flex-1 slide-up">
                            {/* Emotion Box */}
                            <div className="bg-bg-secondary border border-border p-5 rounded-xl flex items-center gap-4">
                                <div className="p-3 bg-bg-primary rounded-lg">
                                    <Activity className="w-6 h-6 text-accent-cyan" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-text-secondary mb-1">Detected Emotion</p>
                                    <p className="text-xl font-bold text-text-primary">{analysisResult.emotion}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-text-secondary mb-1">Confidence</p>
                                    <p className="text-lg font-semibold text-accent-purple">
                                        {(analysisResult.confidence * 100).toFixed(1)}%
                                    </p>
                                </div>
                            </div>

                            {/* Transcript Box */}
                            <div className="bg-bg-secondary border border-border p-5 rounded-xl flex-1">
                                <p className="text-sm text-text-secondary mb-2 uppercase tracking-wider font-semibold">Transcript</p>
                                <p className="text-text-primary italic border-l-2 border-accent-purple pl-4 py-2 mt-2 leading-relaxed bg-bg-primary/50 rounded-r-lg">
                                    "{analysisResult.text}"
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-text-secondary italic opacity-50">
                            <BookOpen className="w-12 h-12 mb-4 opacity-50" />
                            <p>Record your voice to see analysis results here.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Recommendations Section */}
            {analysisResult && (
                <div className="glass-card rounded-2xl p-8 slide-up">
                    <h3 className="text-2xl font-bold mb-6 text-text-primary border-b border-border pb-4 flex justify-between items-center">
                        <span>Recommended Books for {analysisResult.emotion} Mood</span>
                        <span className="text-sm font-normal text-accent-cyan bg-bg-secondary px-3 py-1 rounded-full border border-border">
                            Based on voice sentiment
                        </span>
                    </h3>

                    {loadingRecs ? (
                        <div className="flex justify-center p-12">
                            <div className="spinner"></div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                            {recommendations.map((book, index) => (
                                <div key={index} className="glass-card flex flex-col h-full hover-glow group transition-all duration-300 overflow-hidden">
                                    <div className="h-40 overflow-hidden relative">
                                        <img
                                            src={`https://picsum.photos/seed/${encodeURIComponent(book.title)}/300/200`}
                                            alt={book.title}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        />
                                        <div className="absolute top-2 right-2 bg-accent-cyan text-black text-[10px] font-black px-2 py-1 rounded shadow-lg z-10">
                                            {(book.similarity_score * 100).toFixed(0)}% MATCH
                                        </div>
                                    </div>
                                    <div className="p-4 flex-1 flex flex-col">
                                        <h4 className="font-bold text-text-primary text-sm line-clamp-2 leading-tight mb-1">
                                            {book.title}
                                        </h4>
                                        <p className="text-text-secondary text-xs mb-3">
                                            by {book.author}
                                        </p>
                                        <div className="flex flex-wrap gap-1 mb-4">
                                            <span className="badge badge-purple text-[10px] py-0 px-1.5">{book.genre}</span>
                                        </div>
                                        <button
                                            onClick={() => handleMarkAsRead(book)}
                                            className="btn-secondary w-full py-1.5 text-[10px] font-bold mt-auto"
                                        >
                                            Mark as Read
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {recommendations.length === 0 && !loadingRecs && (
                                <p className="text-text-secondary col-span-full py-12 text-center">No perfect matched books found right now.</p>
                            )}
                        </div>
                    )}

                </div>
            )}
        </div>
    )
}

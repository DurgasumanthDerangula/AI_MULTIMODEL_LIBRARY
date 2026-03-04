import { useState, useEffect } from 'react'
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts'
import {
    BookOpen,
    Star,
    Smile,
    TrendingUp,
    ArrowUpRight,
    Search,
    BookMarked
} from 'lucide-react'
import { getDashboardStats } from '../services/api'
import { toast } from 'react-toastify'

const COLORS = ['#00e5ff', '#ff00cc', '#06ffd9', '#0ea5e9', '#f59e0b', '#ff3b5c', '#a78bfa']

const StatCard = ({ icon: Icon, label, value, trend, colorClass }) => (
    <div className="glass-card p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
            <div className={`p-4 rounded-2xl ${colorClass} bg-opacity-10`}>
                <Icon className={`w-6 h-6 ${colorClass.replace('bg-', 'text-')}`} />
            </div>
            <div>
                <p className="text-text-secondary text-sm font-medium">{label}</p>
                <h3 className="text-2xl font-bold text-text-primary mt-0.5">{value}</h3>
            </div>
        </div>
        {trend && (
            <div className="flex items-center gap-1 text-success text-sm font-bold bg-success/10 px-2 py-1 rounded-lg">
                <ArrowUpRight className="w-4 h-4" />
                {trend}
            </div>
        )}
    </div>
)

export default function DashboardPage() {
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        getDashboardStats()
            .then(res => setStats(res.data))
            .catch(() => toast.error('Failed to load dashboard data'))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return (
        <div className="h-[calc(100vh-64px)] flex items-center justify-center">
            <div className="spinner"></div>
        </div>
    )

    if (!stats) return <div className="p-8 text-center text-text-secondary">No data available yet. Start reading and analyzing to see stats!</div>

    return (
        <div className="page-container space-y-8 pb-12">
            <header className="section-header flex justify-between items-end">
                <div>
                    <h1 className="animate-fade-in">Reader Dashboard</h1>
                    <p className="animate-fade-in delay-100">Welcome back! Here's an overview of your reading journey.</p>
                </div>
                <div className="flex gap-3">
                    <div className="px-4 py-2 bg-accent-purple/10 text-accent-purple border border-accent-purple/20 rounded-xl text-sm font-bold flex items-center gap-2">
                        <Star className="w-4 h-4 fill-current" />
                        Top Genre: {stats.summary.top_genre}
                    </div>
                </div>
            </header>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in delay-200">
                <StatCard
                    icon={BookMarked}
                    label="Books Read"
                    value={stats.summary.total_books_read}
                    trend="+12%"
                    colorClass="bg-accent-purple"
                />
                <StatCard
                    icon={Star}
                    label="Total Reviews"
                    value={stats.summary.total_reviews}
                    colorClass="bg-accent-blue"
                />
                <StatCard
                    icon={Smile}
                    label="Mood Scans"
                    value={stats.summary.total_emotion_scans}
                    colorClass="bg-accent-teal"
                />
                <StatCard
                    icon={TrendingUp}
                    label="Top Emotion"
                    value={stats.summary.top_emotion.charAt(0).toUpperCase() + stats.summary.top_emotion.slice(1)}
                    colorClass="bg-accent-amber"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Emotion Distribution */}
                <div className="lg:col-span-2 glass-card p-6 min-h-[400px]">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <Smile className="w-5 h-5 text-accent-purple" />
                        Emotion Profile
                    </h2>
                    <div className="h-[300px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.emotion_distribution}>
                                <defs>
                                    <linearGradient id="colorEmotion" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.35} />
                                        <stop offset="95%" stopColor="#ff00cc" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" vertical={false} />
                                <XAxis dataKey="emotion" stroke="#94a3b8" fontSize={12} tickFormatter={(v) => v.charAt(0).toUpperCase() + v.slice(1)} />
                                <YAxis stroke="#94a3b8" fontSize={12} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e2130', border: '1px solid #2d3048', borderRadius: '10px' }}
                                    itemStyle={{ color: '#f1f5f9' }}
                                />
                                <Area type="monotone" dataKey="count" stroke="#00e5ff" fillOpacity={1} fill="url(#colorEmotion)" strokeWidth={2.5} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Genre Preference */}
                <div className="glass-card p-6 min-h-[400px]">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-accent-blue" />
                        Genre Preference
                    </h2>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={stats.genre_distribution}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="count"
                                    nameKey="genre"
                                >
                                    {stats.genre_distribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e2130', border: '1px solid #2d3048', borderRadius: '10px' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4">
                        {stats.genre_distribution.slice(0, 4).map((entry, index) => (
                            <div key={entry.genre} className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                <span className="text-xs text-text-secondary font-medium">{entry.genre}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Reading Frequency */}
                <div className="glass-card p-6">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-accent-teal" />
                        Reading Activity (Last 30 Days)
                    </h2>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.reading_frequency}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2d3048" vertical={false} />
                                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                                <YAxis stroke="#94a3b8" fontSize={12} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e2130', border: '1px solid #2d3048', borderRadius: '10px' }}
                                />
                                <Bar dataKey="count" fill="#00e5ff" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Word Cloud / Keywords Highlight */}
                <div className="glass-card p-6">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <Search className="w-5 h-5 text-accent-amber" />
                        Top Review Keywords
                    </h2>
                    <div className="flex flex-wrap gap-3 mt-6">
                        {stats.word_cloud.length > 0 ? stats.word_cloud.map((word, i) => (
                            <span
                                key={word.text}
                                className={`badge badge-purple px-4 py-2 text-sm transition-all hover:scale-110 cursor-default`}
                                style={{
                                    opacity: Math.max(0.4, word.value / (stats.word_cloud[0]?.value || 1)),
                                    transform: `scale(${1 + word.value * 0.05})`,
                                    backgroundColor: i % 2 === 0 ? 'rgba(0,229,255,0.08)' : 'rgba(255,0,204,0.08)',
                                    color: i % 2 === 0 ? '#00e5ff' : '#ff00cc',
                                    borderColor: i % 2 === 0 ? 'rgba(0,229,255,0.3)' : 'rgba(255,0,204,0.3)'
                                }}
                            >
                                {word.text}
                            </span>
                        )) : (
                            <p className="text-text-secondary italic">Start writing reviews to see keywords here!</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

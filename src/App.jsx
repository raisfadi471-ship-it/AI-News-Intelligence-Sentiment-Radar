import React, { useState, useEffect } from 'react';
import {
  Search,
  TrendingUp,
  TrendingDown,
  Minus,
  ExternalLink,
  Filter,
  RefreshCcw,
  Newspaper,
  LayoutDashboard,
  Bell
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { fetchNewsData } from './services/dataService';

const App = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Replace this with your published Google Sheet CSV URL
  const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ2NaOxL182doj3-H0rSlTCvaElQKPKehK6rOpT2B7uo4a1xIZNqzz6ki0El4eFHrWK7AxDZc_Z8npc/pub?gid=0&single=true&output=csv";

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await fetchNewsData(SHEET_URL);
    setNews(data);
    setLoading(false);
  };

  const categories = ['All', ...new Set(news.map(item => item.category))];

  const filteredNews = news.filter(item => {
    const matchesFilter = filter === 'All' || item.category === filter;
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.summary.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getSentimentColor = (label) => {
    switch (label?.toLowerCase()) {
      case 'positive': return 'text-sentiment-positive';
      case 'negative': return 'text-sentiment-negative';
      default: return 'text-sentiment-neutral';
    }
  };

  const getSentimentIcon = (label) => {
    switch (label?.toLowerCase()) {
      case 'positive': return <TrendingUp className="w-4 h-4" />;
      case 'negative': return <TrendingDown className="w-4 h-4" />;
      default: return <Minus className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 space-y-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            AI News Intelligence
          </h1>
          <p className="text-white/50 text-sm mt-1">Sentiment Radar & Automation Dashboard</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="Search intelligence..."
              className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:border-primary/50 transition-all w-full md:w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            onClick={loadData}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-white/50 text-sm">Total Articles</span>
            <Newspaper className="w-4 h-4 text-primary" />
          </div>
          <p className="text-3xl font-bold">{news.length}</p>
        </div>
        <div className="glass p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-white/50 text-sm">Avg. Sentiment</span>
            <TrendingUp className="w-4 h-4 text-sentiment-positive" />
          </div>
          <p className="text-3xl font-bold text-sentiment-positive">
            {(news.reduce((acc, curr) => acc + parseFloat(curr.sentiment_score || 0), 0) / (news.length || 1)).toFixed(2)}
          </p>
        </div>
        <div className="glass p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-white/50 text-sm">Active Monitoring</span>
            <Bell className="w-4 h-4 text-accent animate-pulse-slow" />
          </div>
          <p className="text-3xl font-bold">24/7</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <Filter className="w-4 h-4 text-white/30 mr-2 shrink-0" />
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all shrink-0 ${filter === cat
              ? 'bg-primary text-white'
              : 'bg-white/5 text-white/50 hover:bg-white/10'
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* News Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass h-64 rounded-2xl animate-pulse" />
          ))
        ) : (
          filteredNews.map((item, idx) => (
            <article
              key={idx}
              className="glass p-6 rounded-2xl flex flex-col justify-between glass-hover group h-full"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-white/30 border border-white/10 px-2 py-0.5 rounded-md">
                    {item.category}
                  </span>
                  <div className={`flex items-center gap-1.5 text-xs font-semibold ${getSentimentColor(item.sentiment_label)}`}>
                    {getSentimentIcon(item.sentiment_label)}
                    {item.sentiment_label}
                  </div>
                </div>

                <h3 className="text-lg font-bold leading-tight group-hover:text-primary transition-colors">
                  {item.title}
                </h3>

                <p className="text-white/60 text-sm line-clamp-3 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                <span className="text-[10px] text-white/30">
                  {new Date(item.published_at).toLocaleDateString()}
                </span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-white/50 hover:text-white transition-colors"
                >
                  Source <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
};

export default App;

import React, { useEffect, useState, useCallback } from 'react';
import { History, Search, RefreshCw, Trash2, ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';
import { getAnalysisHistory, clearAnalysisHistory } from '../services/api';

export default function HistoryPage({ onSelectAnalysis }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('All');
  const [clearing, setClearing] = useState(false);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterClass !== 'All') params.classification = filterClass;
      if (search.trim()) params.search = search.trim();
      
      const data = await getAnalysisHistory(params);
      const items = Array.isArray(data) ? data : (data?.history || []);
      setHistory(items);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoading(false);
    }
  }, [filterClass, search]);

  const handleClearHistory = async () => {
    if (window.confirm('Are you sure you want to clear all recent analysis history?')) {
      setClearing(true);
      try {
        await clearAnalysisHistory();
        await fetchHistory();
      } catch (err) {
        console.error('Failed to clear history:', err);
      } finally {
        setClearing(false);
      }
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const getClassBadge = (cls) => {
    if (cls === 'Phishing') {
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
          <AlertOctagon className="w-3 h-3" />
          <span>Phishing</span>
        </span>
      );
    } else if (cls === 'Suspicious') {
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <AlertTriangle className="w-3 h-3" />
          <span>Suspicious</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        <ShieldCheck className="w-3 h-3" />
        <span>Safe</span>
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 flex items-center space-x-3">
            <History className="w-6 h-6 text-cyan-400" />
            <span>Analysis History</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Persisted history of analyzed URLs, risk scores, and classifications
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={fetchHistory}
            className="inline-flex items-center space-x-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleClearHistory}
            disabled={clearing || history.length === 0}
            className="inline-flex items-center space-x-2 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-medium text-rose-400 hover:bg-rose-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{clearing ? 'Clearing...' : 'Clear History'}</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="cyber-card p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-3 items-center justify-between">
        
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by URL or domain..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
          />
        </form>

        {/* Category Pill Filters */}
        <div className="flex items-center space-x-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {['All', 'Safe', 'Suspicious', 'Phishing'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterClass(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filterClass === cat
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

      </div>

      {/* History Table */}
      <div className="cyber-card rounded-2xl border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">Loading analysis history...</div>
        ) : history.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">No matching analysis records found in database.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-mono">
                <tr>
                  <th className="py-3 px-4">URL</th>
                  <th className="py-3 px-4">Classification</th>
                  <th className="py-3 px-4">Risk Score</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Latency</th>
                  <th className="py-3 px-4">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {history.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => onSelectAnalysis && onSelectAnalysis(item)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-cyan-300 truncate max-w-xs" title={item.url}>
                      {item.url}
                    </td>
                    <td className="py-3 px-4">{getClassBadge(item.classification)}</td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-200">{item.risk_score}/100</td>
                    <td className="py-3 px-4 font-mono text-slate-400">{(item.confidence * 100).toFixed(0)}%</td>
                    <td className="py-3 px-4 font-mono text-slate-400">{item.analysis_time_ms}ms</td>
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                      {item.created_at ? new Date(item.created_at).toLocaleString() : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

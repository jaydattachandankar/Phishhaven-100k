import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, ShieldAlert, ShieldCheck, History, MessageSquare, 
  User, LogOut, Search, ArrowRight, ExternalLink, Calendar, 
  CheckCircle2, Clock, Star, AlertTriangle, RefreshCw, Sparkles, Filter
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUserScans, getUserScanStats, getUserFeedbackList, saveUrlScan } from '../services/db';
import { analyzeUrl } from '../services/api';
import RiskMeter from '../components/RiskMeter';
import ExplanationCard from '../components/ExplanationCard';
import GeneralFeedbackModal from '../components/GeneralFeedbackModal';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

export default function UserDashboard({ onNavigateHome, onSelectScanResult }) {
  const { user, profile, signOut, updateProfile, resetPassword } = useAuth();
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'scan' | 'history' | 'feedback' | 'profile'
  
  // Overview Stats
  const [stats, setStats] = useState({ total: 0, phishing: 0, safe: 0, suspicious: 0 });
  const [recentScans, setRecentScans] = useState([]);
  const [loadingScans, setLoadingScans] = useState(true);

  // History Filter
  const [historyFilter, setHistoryFilter] = useState('all');
  const [historySearch, setHistorySearch] = useState('');
  const [allUserScans, setAllUserScans] = useState([]);

  // My Feedback
  const [userFeedback, setUserFeedback] = useState([]);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);

  // Embedded Scanner State
  const [scanInput, setScanInput] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [scanError, setScanError] = useState(null);

  // Profile Form
  const [fullNameInput, setFullNameInput] = useState(profile?.full_name || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(null);

  // Load User Data
  const loadUserData = async () => {
    if (!user?.id) return;
    setLoadingScans(true);
    try {
      const [statsData, scansRes, fbRes] = await Promise.all([
        getUserScanStats(user.id),
        getUserScans(user.id, { limit: 50 }),
        getUserFeedbackList(user.id),
      ]);
      setStats(statsData);
      setAllUserScans(scansRes.data || []);
      setRecentScans((scansRes.data || []).slice(0, 5));
      setUserFeedback(fbRes.data || []);
    } catch (e) {
      console.warn('Error loading user dashboard data:', e);
    } finally {
      setLoadingScans(false);
    }
  };

  useEffect(() => {
    loadUserData();
    if (profile?.full_name) {
      setFullNameInput(profile.full_name);
    }
  }, [user?.id, profile?.full_name]);

  // Handle Embedded Scan
  const handleEmbeddedScan = async (e) => {
    e.preventDefault();
    const target = scanInput.trim();
    if (!target) return;

    setScanning(true);
    setScanError(null);
    setScanResult(null);

    try {
      const res = await analyzeUrl(target);
      setScanResult(res);

      // Save to Supabase url_scans table
      await saveUrlScan({
        userId: user?.id,
        submittedUrl: target,
        prediction: res.classification,
        riskScore: res.risk_score,
        confidence: res.confidence,
        features: res.features || {},
        reasons: res.reasons || [],
      });

      // Refresh telemetry
      loadUserData();
    } catch (err) {
      setScanError(err.response?.data?.detail || 'Scan failed. Please verify URL syntax.');
    } finally {
      setScanning(false);
    }
  };

  // Update Profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccess(null);
    try {
      await updateProfile({ fullName: fullNameInput });
      setProfileSuccess('Profile updated successfully.');
    } catch {
      setProfileSuccess('Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'scan', label: 'Scan URL', icon: ShieldCheck },
    { id: 'history', label: 'Scan History', icon: History, count: stats.total },
    { id: 'feedback', label: 'My Feedback', icon: MessageSquare, count: userFeedback.length },
    { id: 'profile', label: 'Profile Settings', icon: User },
  ];

  // Pie chart data
  const chartData = [
    { name: 'Phishing', value: stats.phishing, color: '#f43f5e' },
    { name: 'Suspicious', value: stats.suspicious, color: '#f59e0b' },
    { name: 'Safe', value: stats.safe, color: '#10b981' },
  ].filter(d => d.value > 0);

  // Filtered scans
  const filteredScans = allUserScans.filter((s) => {
    const matchesFilter = historyFilter === 'all' || s.prediction.toLowerCase() === historyFilter.toLowerCase();
    const matchesSearch = !historySearch.trim() || s.submitted_url.toLowerCase().includes(historySearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-[calc(100vh-4.5rem)] flex flex-col md:flex-row bg-[#080c14] text-slate-100">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-[#0a0f1d] border-b md:border-b-0 md:border-r border-slate-800/80 flex flex-col justify-between flex-shrink-0">
        <div>
          {/* User Profile Snippet */}
          <div className="p-5 border-b border-slate-800/80 bg-slate-900/40">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-bold text-sm shadow-md shadow-cyan-900/30">
                {(profile?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-xs text-slate-100 truncate">
                  {profile?.full_name || 'Cyber Threat Analyst'}
                </div>
                <div className="text-[11px] text-slate-400 font-mono truncate">
                  {user?.email}
                </div>
                <span className="inline-block mt-1 text-[9px] uppercase font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  {profile?.role === 'admin' ? 'Administrator' : 'Standard User'}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(0,242,254,0.1)]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.count !== undefined && item.count > 0 && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800/80 space-y-2">
          <button
            onClick={() => onNavigateHome && onNavigateHome()}
            className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs text-slate-400 hover:text-cyan-300 rounded-lg transition-colors font-mono"
          >
            <ArrowRight className="w-3.5 h-3.5 rotate-180" />
            <span>Back to Main Scanner</span>
          </button>
          <button
            onClick={signOut}
            className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors font-mono"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 lg:p-8 overflow-y-auto max-w-7xl">
        
        {/* ==================================================================== */}
        {/* TAB 1: OVERVIEW */}
        {/* ==================================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
                  <span>Welcome back, {profile?.full_name?.split(' ')[0] || 'User'}</span>
                  <Sparkles className="w-5 h-5 text-cyan-400" />
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Here is your real-time threat intelligence scanning telemetry and protection activity.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('scan')}
                className="cyber-btn px-4 py-2 rounded-xl text-xs font-bold text-slate-950 flex items-center space-x-2 self-start"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Launch New Scan</span>
              </button>
            </div>

            {/* Metric Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Total Scanned */}
              <div className="cyber-card p-5 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-mono uppercase tracking-wider">Total URLs Scanned</span>
                  <History className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="text-3xl font-extrabold text-slate-100 font-mono">
                  {stats.total}
                </div>
                <div className="text-[11px] text-slate-500">
                  Logged in personal telemetry
                </div>
              </div>

              {/* Phishing Detected */}
              <div className="cyber-card p-5 rounded-2xl border border-rose-500/20 space-y-2 bg-gradient-to-b from-rose-950/10 to-transparent">
                <div className="flex items-center justify-between text-rose-300">
                  <span className="text-xs font-mono uppercase tracking-wider">Phishing Threats</span>
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                </div>
                <div className="text-3xl font-extrabold text-rose-400 font-mono">
                  {stats.phishing}
                </div>
                <div className="text-[11px] text-rose-400/80">
                  Malicious URLs intercepted
                </div>
              </div>

              {/* Suspicious Detected */}
              <div className="cyber-card p-5 rounded-2xl border border-amber-500/20 space-y-2 bg-gradient-to-b from-amber-950/10 to-transparent">
                <div className="flex items-center justify-between text-amber-300">
                  <span className="text-xs font-mono uppercase tracking-wider">Suspicious Links</span>
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-3xl font-extrabold text-amber-400 font-mono">
                  {stats.suspicious}
                </div>
                <div className="text-[11px] text-amber-400/80">
                  High-risk heuristics detected
                </div>
              </div>

              {/* Safe Verified */}
              <div className="cyber-card p-5 rounded-2xl border border-emerald-500/20 space-y-2 bg-gradient-to-b from-emerald-950/10 to-transparent">
                <div className="flex items-center justify-between text-emerald-300">
                  <span className="text-xs font-mono uppercase tracking-wider">Safe & Legitimate</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-3xl font-extrabold text-emerald-400 font-mono">
                  {stats.safe}
                </div>
                <div className="text-[11px] text-emerald-400/80">
                  Clean domains verified
                </div>
              </div>
            </div>

            {/* Split Grid: Threat Distribution Chart + Recent Scans */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Threat Distribution Chart */}
              <div className="lg:col-span-1 cyber-card p-6 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
                  Personal Threat Breakdown
                </h3>
                {stats.total === 0 ? (
                  <div className="h-44 flex flex-col items-center justify-center text-slate-500 text-xs">
                    <ShieldCheck className="w-8 h-8 text-slate-600 mb-2" />
                    <span>No scans recorded yet</span>
                  </div>
                ) : (
                  <div className="h-44 relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          innerRadius={45}
                          outerRadius={65}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip 
                          contentStyle={{ 
                            backgroundColor: '#0f172a', 
                            borderColor: '#334155', 
                            borderRadius: '0.75rem',
                            fontSize: '12px' 
                          }} 
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-lg font-bold font-mono text-slate-100">{stats.total}</span>
                      <span className="text-[10px] text-slate-500 uppercase font-mono">Scans</span>
                    </div>
                  </div>
                )}
                
                {/* Legend */}
                <div className="grid grid-cols-3 gap-2 text-[11px] font-mono text-center pt-2 border-t border-slate-800/80">
                  <div>
                    <div className="text-rose-400 font-bold">{stats.phishing}</div>
                    <div className="text-slate-500 text-[10px]">Phishing</div>
                  </div>
                  <div>
                    <div className="text-amber-400 font-bold">{stats.suspicious}</div>
                    <div className="text-slate-500 text-[10px]">Suspicious</div>
                  </div>
                  <div>
                    <div className="text-emerald-400 font-bold">{stats.safe}</div>
                    <div className="text-slate-500 text-[10px]">Safe</div>
                  </div>
                </div>
              </div>

              {/* Recent Scan History Stream */}
              <div className="lg:col-span-2 cyber-card p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
                    Recent Scan Stream
                  </h3>
                  <button
                    onClick={() => setActiveTab('history')}
                    className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors flex items-center space-x-1 font-mono"
                  >
                    <span>View all</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {loadingScans ? (
                  <div className="py-8 text-center text-slate-500 text-xs">
                    Loading scan stream...
                  </div>
                ) : recentScans.length === 0 ? (
                  <div className="py-8 text-center text-slate-500 text-xs space-y-2">
                    <p>No scans performed yet.</p>
                    <button
                      onClick={() => setActiveTab('scan')}
                      className="text-cyan-400 hover:underline text-xs"
                    >
                      Scan your first URL now
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {recentScans.map((scan) => (
                      <div
                        key={scan.id}
                        className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="font-mono text-slate-200 truncate font-medium">
                            {scan.submitted_url}
                          </div>
                          <div className="flex items-center space-x-3 text-[11px] text-slate-500 font-mono">
                            <span>{new Date(scan.scanned_at).toLocaleString()}</span>
                            <span>Score: {Math.round(scan.risk_score)}/100</span>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold flex-shrink-0 ${
                            scan.prediction === 'Phishing'
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              : scan.prediction === 'Suspicious'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {scan.prediction}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 2: EMBEDDED URL SCANNER */}
        {/* ==================================================================== */}
        {activeTab === 'scan' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
                <span>Real-Time URL Threat Scanner</span>
              </h2>
              <p className="text-xs text-slate-400">
                Scans are executed via the FastAPI multimodal AI engine and automatically logged to your Supabase profile.
              </p>
            </div>

            {/* Scan Box */}
            <form onSubmit={handleEmbeddedScan} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  placeholder="Enter target URL to inspect (e.g. http://paypa1-security.com/login)..."
                  className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-3 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                />
              </div>
              <button
                type="submit"
                disabled={scanning || !scanInput.trim()}
                className="cyber-btn px-6 py-3 rounded-xl text-xs font-bold text-slate-950 flex items-center space-x-2 disabled:opacity-50"
              >
                <span>{scanning ? 'Analyzing...' : 'Scan URL'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {scanError && (
              <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-400" />
                <span>{scanError}</span>
              </div>
            )}

            {/* Scan Result */}
            {scanResult && !scanning && (
              <div className="space-y-6 pt-4 animate-in fade-in duration-300">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-1">
                    <RiskMeter
                      score={scanResult.risk_score}
                      classification={scanResult.classification}
                      confidence={scanResult.confidence}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <ExplanationCard
                      reasons={scanResult.reasons}
                      explanations={scanResult.feature_explanations}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="font-mono">Result successfully synced to your Supabase scan telemetry.</span>
                  </div>
                  <button
                    onClick={() => setActiveTab('history')}
                    className="text-cyan-400 hover:underline font-mono text-[11px]"
                  >
                    View in Scan History &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 3: SCAN HISTORY */}
        {/* ==================================================================== */}
        {activeTab === 'history' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-100">Personal Scan History</h2>
                <p className="text-xs text-slate-400">
                  All URLs evaluated by your account with timestamps and risk classifications.
                </p>
              </div>

              {/* Filters */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="Search URL..."
                    className="bg-slate-900 border border-slate-700/80 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>

                <select
                  value={historyFilter}
                  onChange={(e) => setHistoryFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-400 font-mono"
                >
                  <option value="all">All Verdicts</option>
                  <option value="phishing">Phishing</option>
                  <option value="suspicious">Suspicious</option>
                  <option value="safe">Safe</option>
                </select>

                <button
                  onClick={loadUserData}
                  title="Refresh"
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-white"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="cyber-card rounded-2xl border border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-900/90 border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-3 px-4">Scanned URL</th>
                      <th className="py-3 px-4">Verdict</th>
                      <th className="py-3 px-4">Risk Score</th>
                      <th className="py-3 px-4">Confidence</th>
                      <th className="py-3 px-4">Date & Time</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredScans.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500">
                          No scan records match your criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredScans.map((scan) => (
                        <tr key={scan.id} className="hover:bg-slate-900/40 transition-colors">
                          <td className="py-3 px-4 max-w-xs truncate text-slate-200 font-medium">
                            {scan.submitted_url}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                scan.prediction === 'Phishing'
                                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                  : scan.prediction === 'Suspicious'
                                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              }`}
                            >
                              {scan.prediction}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-200">
                            {Math.round(scan.risk_score)} / 100
                          </td>
                          <td className="py-3 px-4 text-slate-400">
                            {(scan.confidence * 100).toFixed(0)}%
                          </td>
                          <td className="py-3 px-4 text-slate-500 text-[11px]">
                            {new Date(scan.scanned_at).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => {
                                if (onSelectScanResult) {
                                  onSelectScanResult({
                                    url: scan.submitted_url,
                                    classification: scan.prediction,
                                    risk_score: scan.risk_score,
                                    confidence: scan.confidence,
                                    features: scan.features,
                                    reasons: scan.reasons,
                                  });
                                }
                              }}
                              className="text-cyan-400 hover:text-cyan-300 hover:underline text-[11px]"
                            >
                              Inspect Details &rarr;
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 4: MY FEEDBACK */}
        {/* ==================================================================== */}
        {activeTab === 'feedback' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-100">My Submitted Feedback</h2>
                <p className="text-xs text-slate-400">
                  Track the status of your reports, feature requests, and suggestions.
                </p>
              </div>

              <button
                onClick={() => setFeedbackModalOpen(true)}
                className="cyber-btn px-4 py-2 rounded-xl text-xs font-bold text-slate-950 flex items-center space-x-2 self-start"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Submit New Feedback</span>
              </button>
            </div>

            {userFeedback.length === 0 ? (
              <div className="cyber-card p-12 text-center rounded-2xl border border-slate-800 space-y-3">
                <MessageSquare className="w-10 h-10 text-slate-600 mx-auto" />
                <h3 className="text-sm font-bold text-slate-300">No feedback submitted yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Have a suggestion, bug report, or detection observation? Submit feedback to help our engineering team.
                </p>
                <button
                  onClick={() => setFeedbackModalOpen(true)}
                  className="cyber-btn px-4 py-2 rounded-xl text-xs font-bold text-slate-950 mt-2"
                >
                  Give Feedback
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {userFeedback.map((fb) => (
                  <div
                    key={fb.id}
                    className="cyber-card p-5 rounded-2xl border border-slate-800 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-mono font-bold">
                          {fb.category}
                        </span>
                        <div className="flex items-center text-amber-400">
                          {Array.from({ length: fb.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                            fb.status === 'Resolved'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : fb.status === 'In Progress'
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          Status: {fb.status}
                        </span>
                        <span className="text-[11px] text-slate-500 font-mono">
                          {new Date(fb.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                      {fb.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 5: PROFILE SETTINGS */}
        {/* ==================================================================== */}
        {activeTab === 'profile' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h2 className="text-xl font-bold text-slate-100">User Profile & Account</h2>
              <p className="text-xs text-slate-400">
                Manage your credentials, display identity, and security preferences.
              </p>
            </div>

            {profileSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{profileSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Display Name</label>
                <input
                  type="text"
                  required
                  value={fullNameInput}
                  onChange={(e) => setFullNameInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Email Address (Supabase Auth)</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full bg-slate-900/60 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-500 font-mono cursor-not-allowed"
                />
                <span className="text-[11px] text-slate-500">Email changes must be verified through Supabase.</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Account Role</label>
                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-mono text-cyan-300 font-bold uppercase">{profile?.role || 'user'}</span>
                  <span className="text-slate-500 text-[11px]">Role managed via database RLS</span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="cyber-btn px-5 py-2.5 rounded-xl text-xs font-bold text-slate-950"
                >
                  {profileSaving ? 'Saving...' : 'Save Profile Changes'}
                </button>

                <button
                  type="button"
                  onClick={() => resetPassword(user?.email).then(() => alert('Password reset link sent to your email.'))}
                  className="text-xs text-cyan-400 hover:text-cyan-300 hover:underline font-mono"
                >
                  Send Password Reset Email
                </button>
              </div>
            </form>
          </div>
        )}

      </main>

      {/* Feedback Modal Trigger */}
      <GeneralFeedbackModal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        onSubmitted={() => {
          loadUserData();
          setActiveTab('feedback');
        }}
      />

    </div>
  );
}

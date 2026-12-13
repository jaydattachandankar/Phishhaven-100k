import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, ShieldCheck, Users, MessageSquare, History, BarChart3, 
  FileText, Settings, Search, ArrowRight, ExternalLink, Calendar, 
  CheckCircle2, Clock, Star, AlertTriangle, RefreshCw, Sparkles, Filter,
  Trash2, Eye, EyeOff, Lock, UserCheck, UserX, AlertOctagon, Check, LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { 
  getAdminOverviewMetrics, getAllFeedback, updateFeedbackStatus, 
  markFeedbackRead, deleteFeedback, getAllUsers, updateUserRole, 
  toggleUserSuspension, getAllScans, getAdminAuditLogs 
} from '../services/db';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend 
} from 'recharts';

export default function AdminDashboard({ onNavigateHome }) {
  const { user, profile, isAdmin, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'feedback' | 'users' | 'scans' | 'analytics' | 'audit' | 'settings'

  // Metric cards
  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    totalScans: 0,
    phishingScans: 0,
    safeScans: 0,
    totalFeedback: 0,
    unreadFeedback: 0,
  });
  const [loading, setLoading] = useState(true);

  // Feedback State
  const [feedbackList, setFeedbackList] = useState([]);
  const [fbSearch, setFbSearch] = useState('');
  const [fbCategory, setFbCategory] = useState('all');
  const [fbStatus, setFbStatus] = useState('all');
  const [fbRead, setFbRead] = useState('all');
  const [fbSort, setFbSort] = useState('newest');
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Users State
  const [usersList, setUsersList] = useState([]);
  const [userSearch, setUserSearch] = useState('');

  // Scans State
  const [scansList, setScansList] = useState([]);
  const [scanSearch, setScanSearch] = useState('');
  const [scanFilter, setScanFilter] = useState('all');

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState([]);

  // Load All Admin Data
  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [overviewData, fbRes, usersRes, scansRes, auditRes] = await Promise.all([
        getAdminOverviewMetrics(),
        getAllFeedback({ search: fbSearch, category: fbCategory, status: fbStatus, isRead: fbRead, sortBy: fbSort }),
        getAllUsers({ search: userSearch }),
        getAllScans({ search: scanSearch, prediction: scanFilter, limit: 100 }),
        getAdminAuditLogs({ limit: 50 }),
      ]);
      setMetrics(overviewData);
      setFeedbackList(fbRes.data || []);
      setUsersList(usersRes.data || []);
      setScansList(scansRes.data || []);
      setAuditLogs(auditRes.data || []);
    } catch (e) {
      console.warn('Error loading admin dashboard data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, fbSearch, fbCategory, fbStatus, fbRead, fbSort, userSearch, scanSearch, scanFilter]);

  // If unauthorized, block strictly
  if (!isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="cyber-card max-w-md w-full p-8 rounded-2xl border border-rose-500/40 text-center space-y-4 shadow-2xl shadow-rose-950/60">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight">403 – Access Denied</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            The Administration Dashboard requires verified <code className="text-cyan-400 font-mono">admin</code> privileges. Your current role is <code className="text-rose-400 font-mono">{profile?.role || 'unauthenticated'}</code>.
          </p>
          <div className="pt-2">
            <button
              onClick={onNavigateHome}
              className="cyber-btn px-6 py-2.5 rounded-xl text-xs font-bold text-slate-950"
            >
              Return to Public Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Handle Feedback Actions
  const handleUpdateStatus = async (fbId, status) => {
    await updateFeedbackStatus(fbId, status, user?.id);
    loadAdminData();
    if (selectedFeedback && selectedFeedback.id === fbId) {
      setSelectedFeedback({ ...selectedFeedback, status, is_read: true });
    }
  };

  const handleToggleRead = async (fbId, currentRead) => {
    await markFeedbackRead(fbId, !currentRead, user?.id);
    loadAdminData();
  };

  const handleDeleteFeedback = async (fbId) => {
    await deleteFeedback(fbId, user?.id);
    setDeleteConfirmId(null);
    setSelectedFeedback(null);
    loadAdminData();
  };

  // Handle User Actions
  const handleToggleRole = async (targetUser) => {
    const newRole = targetUser.role === 'admin' ? 'user' : 'admin';
    if (confirm(`Change ${targetUser.full_name}'s role to ${newRole.toUpperCase()}?`)) {
      await updateUserRole(targetUser.id, newRole, user?.id);
      loadAdminData();
    }
  };

  const handleToggleSuspension = async (targetUser) => {
    const newSuspended = !targetUser.is_suspended;
    const actionText = newSuspended ? 'SUSPEND' : 'RESTORE';
    if (confirm(`Are you sure you want to ${actionText} ${targetUser.full_name}'s account access?`)) {
      await toggleUserSuspension(targetUser.id, newSuspended, user?.id);
      loadAdminData();
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'feedback', label: 'Feedback Management', icon: MessageSquare, count: metrics.unreadFeedback },
    { id: 'users', label: 'User Management', icon: Users, count: metrics.totalUsers },
    { id: 'scans', label: 'URL Scan History', icon: History, count: metrics.totalScans },
    { id: 'analytics', label: 'Analytics & Trends', icon: BarChart3 },
    { id: 'audit', label: 'Security Audit Logs', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Analytics Chart Preparation
  const threatPieData = [
    { name: 'Phishing', value: metrics.phishingScans, color: '#f43f5e' },
    { name: 'Safe', value: metrics.safeScans, color: '#10b981' },
    { name: 'Suspicious', value: Math.max(0, metrics.totalScans - metrics.phishingScans - metrics.safeScans), color: '#f59e0b' },
  ].filter(d => d.value > 0);

  // Category Distribution
  const categoryCounts = feedbackList.reduce((acc, fb) => {
    acc[fb.category] = (acc[fb.category] || 0) + 1;
    return acc;
  }, {});
  const categoryBarData = Object.entries(categoryCounts).map(([cat, count]) => ({
    category: cat.replace(' Suggestion', '').replace(' Accuracy', ''),
    count,
  }));

  return (
    <div className="min-h-[calc(100vh-4.5rem)] flex flex-col md:flex-row bg-[#070b12] text-slate-100">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-[#0a0f1d] border-b md:border-b-0 md:border-r border-slate-800/80 flex flex-col justify-between flex-shrink-0">
        <div>
          {/* Admin Header */}
          <div className="p-5 border-b border-slate-800/80 bg-gradient-to-r from-cyan-950/20 to-transparent">
            <div className="flex items-center space-x-2">
              <span className="p-1 rounded bg-indigo-500/20 text-indigo-400 font-mono text-[10px] font-bold border border-indigo-500/30">
                SECURITY OPS
              </span>
              <span className="text-xs text-slate-400 font-mono">SOC Admin</span>
            </div>
            <h2 className="text-sm font-bold text-slate-100 mt-1">Admin Command Center</h2>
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
                      ? 'bg-gradient-to-r from-indigo-500/20 to-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(0,242,254,0.1)]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.count !== undefined && item.count > 0 && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300">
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
            onClick={onNavigateHome}
            className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs text-slate-400 hover:text-cyan-300 rounded-lg transition-colors font-mono"
          >
            <ArrowRight className="w-3.5 h-3.5 rotate-180" />
            <span>Public Site</span>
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

      {/* Main Admin Dashboard View */}
      <main className="flex-1 p-4 lg:p-8 overflow-y-auto max-w-7xl">
        
        {/* ==================================================================== */}
        {/* TAB 1: OVERVIEW */}
        {/* ==================================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
                  <span>System Administration & SOC Telemetry</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    LIVE
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Unified operational overview across user registration, real-time URL scanning, and user feedback triage.
                </p>
              </div>

              <button
                onClick={loadAdminData}
                className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-400 hover:text-cyan-300 transition-colors self-start flex items-center space-x-1.5 text-xs font-mono"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Live Telemetry</span>
              </button>
            </div>

            {/* 6 High-Level Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
              
              <div className="cyber-card p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[11px] font-mono text-slate-400 uppercase">Total Users</span>
                <div className="text-2xl font-extrabold font-mono text-slate-100">{metrics.totalUsers}</div>
                <span className="text-[10px] text-slate-500">Registered profiles</span>
              </div>

              <div className="cyber-card p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[11px] font-mono text-slate-400 uppercase">URLs Scanned</span>
                <div className="text-2xl font-extrabold font-mono text-cyan-400">{metrics.totalScans}</div>
                <span className="text-[10px] text-slate-500">Total requests</span>
              </div>

              <div className="cyber-card p-4 rounded-xl border border-rose-500/30 space-y-1 bg-rose-950/10">
                <span className="text-[11px] font-mono text-rose-300 uppercase">Phishing Detected</span>
                <div className="text-2xl font-extrabold font-mono text-rose-400">{metrics.phishingScans}</div>
                <span className="text-[10px] text-rose-500">Blocked threats</span>
              </div>

              <div className="cyber-card p-4 rounded-xl border border-emerald-500/30 space-y-1 bg-emerald-950/10">
                <span className="text-[11px] font-mono text-emerald-300 uppercase">Safe URLs</span>
                <div className="text-2xl font-extrabold font-mono text-emerald-400">{metrics.safeScans}</div>
                <span className="text-[10px] text-emerald-500">Verified clean</span>
              </div>

              <div className="cyber-card p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[11px] font-mono text-slate-400 uppercase">Total Feedback</span>
                <div className="text-2xl font-extrabold font-mono text-slate-100">{metrics.totalFeedback}</div>
                <span className="text-[10px] text-slate-500">Submissions</span>
              </div>

              <div className="cyber-card p-4 rounded-xl border border-amber-500/30 space-y-1 bg-amber-950/10">
                <span className="text-[11px] font-mono text-amber-300 uppercase">Unread Feedback</span>
                <div className="text-2xl font-extrabold font-mono text-amber-400">{metrics.unreadFeedback}</div>
                <span className="text-[10px] text-amber-500">Awaiting review</span>
              </div>
            </div>

            {/* Overview Double Column: Scans Stream + Feedback Triage Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Recent Scan History */}
              <div className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
                    Latest System Scan Stream
                  </h3>
                  <button
                    onClick={() => setActiveTab('scans')}
                    className="text-xs text-cyan-400 hover:underline font-mono"
                  >
                    View All &rarr;
                  </button>
                </div>

                <div className="space-y-2">
                  {scansList.slice(0, 5).map((scan) => (
                    <div
                      key={scan.id}
                      className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="font-mono text-slate-200 truncate">{scan.submitted_url}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {new Date(scan.scanned_at).toLocaleString()} • Score: {Math.round(scan.risk_score)}/100
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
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
              </div>

              {/* Unread Feedback Triage */}
              <div className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
                    Pending Feedback Triage
                  </h3>
                  <button
                    onClick={() => setActiveTab('feedback')}
                    className="text-xs text-cyan-400 hover:underline font-mono"
                  >
                    Triage Queue &rarr;
                  </button>
                </div>

                <div className="space-y-2">
                  {feedbackList.slice(0, 5).map((fb) => (
                    <div
                      key={fb.id}
                      onClick={() => { setSelectedFeedback(fb); setActiveTab('feedback'); }}
                      className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-200">{fb.user_name}</span>
                        <span className="text-[10px] font-mono text-slate-500">{new Date(fb.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1">{fb.message}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 2: FEEDBACK MANAGEMENT */}
        {/* ==================================================================== */}
        {activeTab === 'feedback' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-100">Feedback Management System</h2>
                <p className="text-xs text-slate-400">
                  Review, filter, triage, and respond to user suggestions, bug reports, and model observations.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Search */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={fbSearch}
                    onChange={(e) => setFbSearch(e.target.value)}
                    placeholder="Search name, email, text..."
                    className="bg-slate-900 border border-slate-700/80 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>

                {/* Category Filter */}
                <select
                  value={fbCategory}
                  onChange={(e) => setFbCategory(e.target.value)}
                  className="bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-400 font-mono"
                >
                  <option value="all">All Categories</option>
                  <option value="Bug Report">Bug Report</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Detection Accuracy">Detection Accuracy</option>
                  <option value="UI/UX Suggestion">UI/UX Suggestion</option>
                  <option value="General Feedback">General Feedback</option>
                </select>

                {/* Status Filter */}
                <select
                  value={fbStatus}
                  onChange={(e) => setFbStatus(e.target.value)}
                  className="bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-400 font-mono"
                >
                  <option value="all">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>

                {/* Read Filter */}
                <select
                  value={fbRead}
                  onChange={(e) => setFbRead(e.target.value)}
                  className="bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-400 font-mono"
                >
                  <option value="all">All Read States</option>
                  <option value="unread">Unread Only</option>
                  <option value="read">Read Only</option>
                </select>

                {/* Sort Order */}
                <select
                  value={fbSort}
                  onChange={(e) => setFbSort(e.target.value)}
                  className="bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-400 font-mono"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="rating">Highest Rating</option>
                </select>
              </div>
            </div>

            {/* Feedback Table */}
            <div className="cyber-card rounded-2xl border border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-900/90 border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Rating</th>
                      <th className="py-3 px-4">Message Snippet</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Submitted</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {feedbackList.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-500">
                          No feedback items match the active filters.
                        </td>
                      </tr>
                    ) : (
                      feedbackList.map((fb) => (
                        <tr 
                          key={fb.id} 
                          className={`hover:bg-slate-900/50 transition-colors ${!fb.is_read ? 'bg-cyan-950/10' : ''}`}
                        >
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-200">{fb.user_name}</div>
                            <div className="text-[10px] text-slate-500">{fb.user_email}</div>
                          </td>

                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/10 border border-cyan-500/20 text-cyan-300">
                              {fb.category}
                            </span>
                          </td>

                          <td className="py-3 px-4">
                            <div className="flex items-center text-amber-400">
                              {Array.from({ length: fb.rating || 5 }).map((_, i) => (
                                <Star key={i} className="w-3 h-3 fill-amber-400" />
                              ))}
                            </div>
                          </td>

                          <td className="py-3 px-4 max-w-xs truncate text-slate-300 font-sans">
                            {fb.message}
                          </td>

                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                fb.status === 'Resolved'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : fb.status === 'In Progress'
                                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {fb.status}
                            </span>
                          </td>

                          <td className="py-3 px-4 text-slate-500 text-[11px]">
                            {new Date(fb.created_at).toLocaleDateString()}
                          </td>

                          <td className="py-3 px-4 text-right space-x-2">
                            <button
                              onClick={() => setSelectedFeedback(fb)}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px]"
                            >
                              Inspect
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(fb.id)}
                              className="px-2 py-1 rounded bg-rose-950/40 border border-rose-500/30 hover:bg-rose-900/50 text-rose-300 text-[11px]"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Feedback Detail Inspector Modal */}
            {selectedFeedback && (
              <div 
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
                onClick={() => setSelectedFeedback(null)}
              >
                <div 
                  className="cyber-card max-w-lg w-full p-6 rounded-2xl border border-cyan-500/40 space-y-4 relative animate-in fade-in zoom-in-95"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center space-x-2">
                      <span className="p-1 rounded bg-cyan-500/10 text-cyan-400 font-mono text-[10px]">
                        FEEDBACK #{selectedFeedback.id.slice(0, 8)}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        {new Date(selectedFeedback.created_at).toLocaleString()}
                      </span>
                    </div>
                    <button onClick={() => setSelectedFeedback(null)} className="text-slate-400 hover:text-white">
                      &times;
                    </button>
                  </div>

                  {/* User info */}
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1 text-xs font-mono">
                    <div className="text-slate-300"><span className="text-slate-500">From:</span> {selectedFeedback.user_name} ({selectedFeedback.user_email})</div>
                    <div className="text-slate-300"><span className="text-slate-500">Category:</span> {selectedFeedback.category}</div>
                    <div className="flex items-center space-x-2 text-slate-300">
                      <span className="text-slate-500">Rating:</span>
                      <span className="text-amber-400">{selectedFeedback.rating} / 5 Stars</span>
                    </div>
                  </div>

                  {/* Message body */}
                  <div className="space-y-1">
                    <span className="text-xs font-mono text-slate-400 uppercase">Message Content:</span>
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 leading-relaxed font-sans max-h-48 overflow-y-auto">
                      {selectedFeedback.message}
                    </div>
                  </div>

                  {/* Status Triage Controls */}
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <span className="text-xs font-mono text-slate-400">Change Triage Status:</span>
                    <div className="flex items-center gap-2">
                      {['Pending', 'In Progress', 'Resolved'].map((st) => (
                        <button
                          key={st}
                          onClick={() => handleUpdateStatus(selectedFeedback.id, st)}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                            selectedFeedback.status === st
                              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-900/30'
                              : 'bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => handleToggleRead(selectedFeedback.id, selectedFeedback.is_read)}
                      className="text-xs text-slate-400 hover:text-cyan-300 font-mono"
                    >
                      Mark as {selectedFeedback.is_read ? 'Unread' : 'Read'}
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(selectedFeedback.id)}
                      className="text-xs text-rose-400 hover:underline font-mono"
                    >
                      Delete Feedback
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirmId && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                <div className="cyber-card max-w-sm w-full p-6 rounded-2xl border border-rose-500/40 text-center space-y-4">
                  <AlertOctagon className="w-10 h-10 text-rose-400 mx-auto" />
                  <h3 className="text-base font-bold text-slate-100">Delete Feedback Record?</h3>
                  <p className="text-xs text-slate-400">
                    This action will permanently remove this feedback message from the Supabase database and record an audit log event.
                  </p>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="flex-1 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleDeleteFeedback(deleteConfirmId)}
                      className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white"
                    >
                      Confirm Delete
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 3: USER MANAGEMENT */}
        {/* ==================================================================== */}
        {activeTab === 'users' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-100">User Management</h2>
                <p className="text-xs text-slate-400">
                  Manage registered user profiles, access roles, and account suspension policies.
                </p>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search user name or email..."
                  className="bg-slate-900 border border-slate-700/80 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                />
              </div>
            </div>

            <div className="cyber-card rounded-2xl border border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-900/90 border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-3 px-4">User Identity</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Account Status</th>
                      <th className="py-3 px-4">Registered Date</th>
                      <th className="py-3 px-4">Activity Scans</th>
                      <th className="py-3 px-4 text-right">Administrative Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {usersList.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-200">{u.full_name}</div>
                          <div className="text-[10px] text-slate-500">{u.email}</div>
                        </td>

                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              u.role === 'admin'
                                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {u.role.toUpperCase()}
                          </span>
                        </td>

                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              u.is_suspended
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            }`}
                          >
                            {u.is_suspended ? 'SUSPENDED' : 'ACTIVE'}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-slate-500 text-[11px]">
                          {new Date(u.created_at).toLocaleDateString()}
                        </td>

                        <td className="py-3 px-4 font-bold text-slate-300">
                          {u.total_scans ?? 0} scans
                        </td>

                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => handleToggleRole(u)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px]"
                          >
                            {u.role === 'admin' ? 'Demote' : 'Promote to Admin'}
                          </button>
                          <button
                            onClick={() => handleToggleSuspension(u)}
                            className={`px-2 py-1 rounded text-[11px] ${
                              u.is_suspended
                                ? 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-900/40'
                                : 'bg-rose-950/40 border border-rose-500/30 text-rose-300 hover:bg-rose-900/40'
                            }`}
                          >
                            {u.is_suspended ? 'Unsuspend' : 'Suspend'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 4: URL SCAN MONITORING */}
        {/* ==================================================================== */}
        {activeTab === 'scans' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-100">Live URL Scan Monitoring</h2>
                <p className="text-xs text-slate-400">
                  Global feed of all URL detection events executed through PhishHaven 2.0.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={scanSearch}
                    onChange={(e) => setScanSearch(e.target.value)}
                    placeholder="Search URL..."
                    className="bg-slate-900 border border-slate-700/80 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>

                <select
                  value={scanFilter}
                  onChange={(e) => setScanFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-400 font-mono"
                >
                  <option value="all">All Verdicts</option>
                  <option value="Phishing">Phishing</option>
                  <option value="Suspicious">Suspicious</option>
                  <option value="Safe">Safe</option>
                </select>
              </div>
            </div>

            <div className="cyber-card rounded-2xl border border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-900/90 border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-3 px-4">Target URL</th>
                      <th className="py-3 px-4">Verdict</th>
                      <th className="py-3 px-4">Risk Score</th>
                      <th className="py-3 px-4">Confidence</th>
                      <th className="py-3 px-4">User Identity</th>
                      <th className="py-3 px-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {scansList.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-3 px-4 max-w-sm truncate text-slate-200 font-medium font-mono">
                          {s.submitted_url}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              s.prediction === 'Phishing'
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : s.prediction === 'Suspicious'
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            }`}
                          >
                            {s.prediction}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-100">
                          {Math.round(s.risk_score)} / 100
                        </td>
                        <td className="py-3 px-4 text-slate-400">
                          {(s.confidence * 100).toFixed(0)}%
                        </td>
                        <td className="py-3 px-4 text-slate-400">
                          {s.profiles?.email || (s.user_id ? 'Authenticated' : 'Guest / Anonymous')}
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-[11px]">
                          {new Date(s.scanned_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 5: ANALYTICS & CHARTS */}
        {/* ==================================================================== */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-100">Threat Intelligence Analytics</h2>
              <p className="text-xs text-slate-400">
                Visualized empirical detection telemetry computed from real database records.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Verdict Distribution Pie Chart */}
              <div className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
                  Phishing vs Safe Ratio
                </h3>
                <div className="h-64 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={threatPieData}
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {threatPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }} 
                      />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Feedback Category Distribution */}
              <div className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
                  Feedback Category Breakdown
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryBarData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="category" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }} 
                      />
                      <Bar dataKey="count" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 6: AUDIT LOGS */}
        {/* ==================================================================== */}
        {activeTab === 'audit' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-100">Administrative Audit Trail</h2>
              <p className="text-xs text-slate-400">
                Immutable security logs tracking status changes, role updates, and feedback deletions.
              </p>
            </div>

            <div className="cyber-card rounded-2xl border border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-900/90 border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Operator</th>
                      <th className="py-3 px-4">Action</th>
                      <th className="py-3 px-4">Target Type</th>
                      <th className="py-3 px-4">Target ID</th>
                      <th className="py-3 px-4">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-900/40">
                        <td className="py-3 px-4 text-slate-500 text-[11px]">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-slate-300 font-bold">
                          {log.admin_name || log.admin_email}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400">{log.target_type}</td>
                        <td className="py-3 px-4 text-slate-500 truncate max-w-xs">{log.target_id}</td>
                        <td className="py-3 px-4 text-slate-400 font-mono text-[10px]">
                          {JSON.stringify(log.details)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 7: SETTINGS */}
        {/* ==================================================================== */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h2 className="text-xl font-bold text-slate-100">System Infrastructure Settings</h2>
              <p className="text-xs text-slate-400">
                Core configuration, Supabase connection status, and security compliance parameters.
              </p>
            </div>

            <div className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-slate-400">System Version:</span>
                <span className="text-cyan-400 font-bold">PhishHaven 2.0.0 Enterprise</span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-slate-400">Database Engine:</span>
                <span className="text-slate-200">Supabase PostgreSQL 15 + RLS</span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-slate-400">Row Level Security (RLS):</span>
                <span className="text-emerald-400 font-bold">ENABLED (4 Tables)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">FastAPI Model Inference Server:</span>
                <span className="text-emerald-400 font-bold">ONLINE (:8000)</span>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

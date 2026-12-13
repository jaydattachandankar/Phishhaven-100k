import React, { useEffect, useState } from 'react';
import { 
  ShieldCheck, Cpu, Info, History, User, LogIn, LogOut, 
  MessageSquare, ShieldAlert, LayoutDashboard, Sparkles 
} from 'lucide-react';
import { checkHealth } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ activePage, setActivePage, onOpenAuth, onOpenFeedback }) {
  const [systemOnline, setSystemOnline] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const { user, profile, isAdmin, signOut, isConfigured } = useAuth();

  useEffect(() => {
    const check = async () => {
      try {
        const res = await checkHealth();
        setSystemOnline(true);
        setIsDemo(res?.mode === 'demo');
      } catch (err) {
        setSystemOnline(false);
      }
    };
    check();
    const interval = setInterval(check, 10000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'home', label: 'Detect URL', icon: ShieldCheck },
    { id: 'history', label: 'Analysis History', icon: History },
    { id: 'analytics', label: 'Analytics & Models', icon: Cpu },
    { id: 'methodology', label: 'Methodology', icon: Info },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#0b0f19]/90 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        
        {/* Brand */}
        <div 
          onClick={() => setActivePage('home')}
          className="flex items-center space-x-3 cursor-pointer group flex-shrink-0"
        >
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-500/20 via-blue-600/30 to-violet-600/30 border border-cyan-500/30 group-hover:border-cyan-400/60 transition-all">
            <ShieldCheck className="w-6 h-6 text-cyan-400 group-hover:scale-110 transition-transform" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
                PhishHaven 2.0
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hidden sm:inline">
                ENTERPRISE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden md:block">
              Detect. Understand. Stay Safe.
            </p>
          </div>
        </div>

        {/* Public Navigation Tabs */}
        <nav className="hidden lg:flex items-center space-x-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(0,242,254,0.15)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Actions & User Authentication Area */}
        <div className="flex items-center space-x-2 sm:space-x-2.5">
          
          {/* Universal Feedback Button */}
          <button
            onClick={onOpenFeedback}
            className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-slate-300 hover:text-cyan-300 text-xs font-mono transition-colors"
            title="Submit Feedback"
          >
            <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
            <span>Feedback</span>
          </button>

          {/* User Logged In State */}
          {user ? (
            <div className="flex items-center space-x-2">
              
              {/* If Admin: Quick Link to Admin Panel */}
              {isAdmin && (
                <button
                  onClick={() => setActivePage('admin')}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all ${
                    activePage === 'admin'
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                      : 'bg-indigo-950/40 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-900/40'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Admin Panel</span>
                </button>
              )}

              {/* User Dashboard Button */}
              <button
                onClick={() => setActivePage('user-dashboard')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all ${
                  activePage === 'user-dashboard'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_15px_rgba(0,242,254,0.15)]'
                    : 'bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-500/40'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Dashboard</span>
              </button>

              {/* User Avatar Pill */}
              <div 
                onClick={() => setActivePage('user-dashboard')}
                className="flex items-center space-x-2 bg-slate-900/90 border border-slate-800 px-2.5 py-1 rounded-xl cursor-pointer hover:border-slate-700"
              >
                <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-extrabold text-[11px]">
                  {(profile?.full_name || user.email || 'U').charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-mono text-slate-300 hidden md:inline truncate max-w-[100px]">
                  {profile?.full_name?.split(' ')[0] || user.email?.split('@')[0]}
                </span>
                <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase ${
                  profile?.role === 'admin'
                    ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                    : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                }`}>
                  {profile?.role || 'user'}
                </span>
              </div>

              {/* Logout Icon Button */}
              <button
                onClick={signOut}
                title="Sign Out"
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            /* Logged Out: Sign In & Register */
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-slate-900 border border-slate-700 hover:border-slate-600 transition-all font-mono"
              >
                <LogIn className="w-3.5 h-3.5 text-cyan-400" />
                <span>Sign In</span>
              </button>

              <button
                onClick={() => onOpenAuth('register')}
                className="cyber-btn px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-950 flex items-center space-x-1.5 font-mono shadow-md shadow-cyan-900/20"
              >
                <span>Get Started</span>
              </button>
            </div>
          )}

          {/* System Status Indicator */}
          <div className="hidden xl:flex items-center space-x-2 text-[11px] bg-slate-900/80 px-2.5 py-1 rounded-full border border-slate-800">
            <span className={`w-2 h-2 rounded-full ${systemOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
            <span className="text-slate-300 font-mono">
              {systemOnline ? (isDemo ? 'Demo Engine' : 'Engine Online') : 'Connecting...'}
            </span>
          </div>

        </div>

      </div>
    </header>
  );
}

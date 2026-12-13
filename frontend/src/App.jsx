import React, { useState } from 'react';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import HistoryPage from './pages/HistoryPage';
import AnalyticsPage from './pages/AnalyticsPage';
import MethodologyPage from './pages/MethodologyPage';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import FeedbackModal from './components/FeedbackModal';
import GeneralFeedbackModal from './components/GeneralFeedbackModal';
import AuthModal from './components/AuthModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { getAnalysisById } from './services/api';

function MainApp() {
  const [activePage, setActivePage] = useState('home');
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  
  // Modals
  const [analysisFeedbackOpen, setAnalysisFeedbackOpen] = useState(false);
  const [generalFeedbackOpen, setGeneralFeedbackOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'

  const { user, isAdmin } = useAuth();

  const handleSelectAnalysis = async (item) => {
    try {
      if (item.id) {
        const full = await getAnalysisById(item.id);
        setSelectedAnalysis({ ...item, ...full });
      } else {
        setSelectedAnalysis(item);
      }
    } catch {
      setSelectedAnalysis(item);
    }
    setActivePage('home');
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleSuccessfulAuth = () => {
    // If admin signs in, direct to admin, else user dashboard
    if (isAdmin) {
      setActivePage('admin');
    } else {
      setActivePage('user-dashboard');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100 selection:bg-cyan-500 selection:text-black">
      
      {/* Top Navbar */}
      <Navbar 
        activePage={activePage} 
        setActivePage={setActivePage}
        onOpenAuth={handleOpenAuth}
        onOpenFeedback={() => setGeneralFeedbackOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            initialResult={selectedAnalysis}
            onAnalysisComplete={(res) => setSelectedAnalysis(res)}
          />
        )}
        {activePage === 'history' && (
          <HistoryPage onSelectAnalysis={handleSelectAnalysis} />
        )}
        {activePage === 'analytics' && (
          <AnalyticsPage />
        )}
        {activePage === 'methodology' && (
          <MethodologyPage />
        )}
        {activePage === 'user-dashboard' && (
          user ? (
            <UserDashboard 
              onNavigateHome={() => setActivePage('home')}
              onSelectScanResult={(res) => {
                setSelectedAnalysis(res);
                setActivePage('home');
              }}
            />
          ) : (
            <div className="py-20 text-center space-y-4">
              <h2 className="text-xl font-bold text-slate-100">Sign in to view your User Dashboard</h2>
              <p className="text-xs text-slate-400">Personal telemetry requires authentication.</p>
              <button
                onClick={() => handleOpenAuth('login')}
                className="cyber-btn px-6 py-2.5 rounded-xl text-xs font-bold text-slate-950"
              >
                Sign In Now
              </button>
            </div>
          )
        )}
        {activePage === 'admin' && (
          <AdminDashboard 
            onNavigateHome={() => setActivePage('home')}
          />
        )}
      </main>

      {/* Floating Feedback Launcher for last scan analysis */}
      {selectedAnalysis && activePage === 'home' && (
        <div className="fixed bottom-4 right-4 z-40">
          <button
            onClick={() => setAnalysisFeedbackOpen(true)}
            className="cyber-btn px-4 py-2.5 rounded-full text-xs font-bold shadow-2xl flex items-center space-x-2 border border-cyan-400/40"
          >
            <span>Feedback on last analysis</span>
          </button>
        </div>
      )}

      {/* Analysis Specific Feedback Modal */}
      <FeedbackModal
        isOpen={analysisFeedbackOpen}
        onClose={() => setAnalysisFeedbackOpen(false)}
        analysisId={selectedAnalysis?.id}
        url={selectedAnalysis?.url || selectedAnalysis?.normalized_url || ''}
      />

      {/* Universal General Feedback Modal */}
      <GeneralFeedbackModal
        isOpen={generalFeedbackOpen}
        onClose={() => setGeneralFeedbackOpen(false)}
      />

      {/* Auth Modal (Sign In / Register / Forgot Password) */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
        onSuccessfulAuth={handleSuccessfulAuth}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-slate-300 font-semibold tracking-wide">PhishHaven 2.0</span>
            <span className="text-slate-600">|</span>
            <span>Enterprise Threat Intelligence &amp; Supabase Integration</span>
          </div>
          <div className="text-slate-400 font-sans text-xs">
            <span className="text-cyan-400 font-medium">Detect.</span>{' '}
            <span className="text-indigo-400 font-medium">Understand.</span>{' '}
            <span className="text-emerald-400 font-medium">Stay Safe.</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

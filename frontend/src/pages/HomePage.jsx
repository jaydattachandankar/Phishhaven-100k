import BenchmarkSection from '../components/BenchmarkSection';
import React, { useState, useEffect } from 'react';
import { Search, ArrowRight, Loader2, Sparkles, AlertOctagon } from 'lucide-react';
import { analyzeUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { saveUrlScan } from '../services/db';
import RiskMeter from '../components/RiskMeter';
import ExplanationCard from '../components/ExplanationCard';
import RedirectChain from '../components/RedirectChain';

export default function HomePage({ onAnalysisComplete, initialResult }) {
  const { user } = useAuth();
  const [urlInput, setUrlInput] = useState(initialResult?.url || '');
  const [loading, setLoading] = useState(false);
  const [stepMessage, setStepMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);
  const [result, setResult] = useState(initialResult || null);

  useEffect(() => {
    if (initialResult) {
      setResult(initialResult);
      setUrlInput(initialResult.url || initialResult.normalized_url || '');
      setErrorMsg(null);
    }
  }, [initialResult]);

  const sampleLinks = [
    { label: 'Legitimate (Google)', url: 'https://www.google.com/search?q=cybersecurity+defense' },
    { label: 'Phishing (PayPal Typosquat)', url: 'http://paypa1-security-verification.com/login.php' },
    { label: 'AI-Generated Phishing', url: 'http://a0b1c2d3e4f5a6b7.paypal-auth-verify.xyz/login' },
    { label: 'Shortened Link', url: 'http://bit.ly/sample-link' },
  ];

  const handleAnalyze = async (urlToTest) => {
    const target = urlToTest || urlInput;
    if (!target) return;

    setLoading(true);
    setErrorMsg(null);
    setResult(null);

    const steps = [
      'Normalizing & validating URL safely...',
      'Checking loopback & SSRF IP protections...',
      'Tracing redirect chain & webpage structure...',
      'Extracting 25+ multimodal URL features...',
      'Evaluating XGBoost & Random Forest ensemble...',
      'Computing XAI feature contribution breakdown...'
    ];

    let stepIdx = 0;
    setStepMessage(steps[0]);

    const timer = setInterval(() => {
      stepIdx++;
      if (stepIdx < steps.length) {
        setStepMessage(steps[stepIdx]);
      }
    }, 400);

    try {
      const data = await analyzeUrl(target);
      clearInterval(timer);
      setResult(data);
      if (onAnalysisComplete) {
        onAnalysisComplete(data);
      }

      // Automatically log scan event in Supabase
      saveUrlScan({
        userId: user?.id || null,
        submittedUrl: target,
        prediction: data.classification,
        riskScore: data.risk_score,
        confidence: data.confidence,
        features: data.features || {},
        reasons: data.reasons || [],
      }).catch((err) => console.warn('Supabase scan save notice:', err));
    } catch (err) {
      clearInterval(timer);
      setErrorMsg(err.response?.data?.detail || 'Analysis failed. Please verify URL format.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-10">
      
      {/* Hero Section */}
      <div className="text-center space-y-4 max-w-3xl mx-auto pt-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono">
          <Sparkles className="w-3.5 h-3.5" />
          <span>ADAPTIVE REAL-TIME PHISHING DETECTION ENGINE</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-100">
          Real-Time URL Threat{' '}
          <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
            Inspection &amp; Analysis
          </span>
        </h1>
        <p className="text-sm md:text-base text-slate-400 leading-relaxed">
          PhishHaven 2.0 combines lexical URL parsing, safe redirect expansion, webpage structural inspection, and ensemble ML models to detect human-crafted and AI-generated phishing links.
        </p>
      </div>

      {/* URL Input Box */}
      <div className="max-w-3xl mx-auto">
        <div className="cyber-card-glow p-3 rounded-2xl border border-cyan-500/30 shadow-2xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAnalyze();
            }}
            className="flex flex-col sm:flex-row items-center gap-2"
          >
            <div className="relative w-full flex items-center">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Enter suspicious URL to analyze (e.g., https://example.com/login)..."
                className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl pl-12 pr-4 py-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !urlInput.trim()}
              className="cyber-btn px-7 py-3.5 rounded-xl text-sm font-bold flex items-center justify-center space-x-2 w-full sm:w-auto flex-shrink-0 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-900" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <span>Analyze URL</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Quick Sample Links */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-slate-500 font-mono">Test Samples:</span>
          {sampleLinks.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => {
                setUrlInput(sample.url);
                handleAnalyze(sample.url);
              }}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-cyan-300 hover:border-cyan-500/30 transition-all font-mono"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Progress Animation */}
      {loading && (
        <div className="max-w-xl mx-auto p-6 cyber-card rounded-2xl border border-cyan-500/20 text-center space-y-4 animate-pulse">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin mx-auto" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-200">{stepMessage}</p>
            <p className="text-xs text-slate-500 font-mono">Sandbox isolation & SSRF protection active</p>
          </div>
        </div>
      )}

      {/* Validation Error Message */}
      {errorMsg && (
        <div className="max-w-xl mx-auto p-4 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-3">
          <AlertOctagon className="w-5 h-5 text-rose-400 flex-shrink-0" />
          <div>
            <span className="font-bold">Validation Error: </span>
            <span>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* Analysis Result Display */}
      {result && !loading && (
        <div className="space-y-8 max-w-5xl mx-auto pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Risk Meter */}
            <div className="lg:col-span-1">
              <RiskMeter
                score={result.risk_score}
                classification={result.classification}
                confidence={result.confidence}
              />
            </div>

            {/* Right Column: XAI Explanation */}
            <div className="lg:col-span-2">
              <ExplanationCard
                reasons={result.reasons}
                explanations={result.feature_explanations}
              />
            </div>

          </div>

          {/* Redirect Chain */}
          <RedirectChain chain={result.redirect_chain} />

          {/* Extracted Features Grid */}
          <div className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="font-bold text-slate-100 text-sm font-mono uppercase tracking-wider text-cyan-400">
              Extracted Feature Matrix ({Object.keys(result.features || {}).length} Features)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-xs">
              {Object.entries(result.features || {}).map(([key, val]) => (
                <div key={key} className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80">
                  <div className="text-slate-400 text-[10px] truncate">{key}</div>
                  <div className="font-mono text-cyan-300 font-bold text-xs mt-0.5">{String(val)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    
      <BenchmarkSection />
    </div>
  );
}

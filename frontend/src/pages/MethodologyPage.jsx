import React from 'react';
import { Info, Layers, ShieldCheck, Lock, GitBranch } from 'lucide-react';

export default function MethodologyPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-100 flex items-center space-x-3">
          <Info className="w-6 h-6 text-cyan-400" />
          <span>System Methodology & Architecture</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Technical specifications, research contributions, and security framework of PhishHaven 2.0
        </p>
      </div>

      {/* Problem Statement & Research Contribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider">
            <Layers className="w-4 h-4" />
            <span>Problem Statement & Research Gap</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Original phishing URL detection systems suffer from critical vulnerabilities when attackers utilize newly registered domains, AI-generated phishing links (e.g. DeepPhish-like high-entropy subdomains), link shorteners, Unicode/IDN homograph obfuscation, and multi-hop HTTP redirects.
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            PhishHaven 2.0 addresses these limitations by establishing a multimodal detection framework combining lexical analysis, safe redirect expansion, webpage structural parsing, ensemble machine learning, and explainable AI (XAI).
          </p>
        </div>

        <div className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Core Objectives & Innovations</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-start space-x-2">
              <span className="text-cyan-400 font-bold">•</span>
              <span><strong>Multimodal Feature Extraction:</strong> 25+ lexical, pattern, webpage HTML, and redirect features.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-cyan-400 font-bold">•</span>
              <span><strong>Explainable AI (XAI):</strong> Transparent risk scoring with top feature contribution breakdown.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-cyan-400 font-bold">•</span>
              <span><strong>Safe Redirect Resolution:</strong> SSRF-protected sandboxed redirect inspection up to 5 hops.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-cyan-400 font-bold">•</span>
              <span><strong>Empirical ML Benchmarks:</strong> Evaluation of 7 algorithms (Gradient Boosting Classifier, XGBoost, Random Forest, Extra Trees, SVM, Decision Tree, Logistic Regression).</span>
            </li>
          </ul>
        </div>

      </div>

      {/* System Architecture Flowchart */}
      <div className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="font-bold text-slate-100 text-sm font-mono uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
          <GitBranch className="w-4 h-4" />
          <span>System Pipeline & Data Flow</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 text-center text-xs">
          <div className="p-3 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-300 font-mono">
            1. User URL Input
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-300 font-mono">
            2. URL Normalization & SSRF Check
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-300 font-mono">
            3. Safe Redirect Resolution
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-300 font-mono">
            4. Feature Extraction (25+ Feats)
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-300 font-mono">
            5. Ensemble ML Prediction
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-300 font-mono">
            6. XAI Risk Score & Dashboard
          </div>
        </div>
      </div>

      {/* Security & SSRF Protection Controls */}
      <div className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="font-bold text-slate-100 text-sm font-mono uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
          <Lock className="w-4 h-4" />
          <span>Security & Adversarial Safeguards</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1.5">
            <h4 className="font-bold text-slate-200">SSRF & Loopback Blocking</h4>
            <p className="text-slate-400 leading-relaxed">
              Blocks request routing to RFC 1918 private IPv4 addresses (`127.0.0.1`, `10.0.0.0/8`, `192.168.0.0/16`), AWS metadata (`169.254.169.254`), and loopback hostnames.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1.5">
            <h4 className="font-bold text-slate-200">Redirect Hop & Timeout Limits</h4>
            <p className="text-slate-400 leading-relaxed">
              Restricts redirect traversal to a maximum of 5 hops with a strict 3-second timeout per hop and a 1MB payload size ceiling to prevent denial-of-service.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1.5">
            <h4 className="font-bold text-slate-200">Non-Executing HTML Parser</h4>
            <p className="text-slate-400 leading-relaxed">
              Parses webpage HTML structural DOM indicators safely using BeautifulSoup without executing untrusted JavaScript code on the host system.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}

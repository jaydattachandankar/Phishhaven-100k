import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';

export default function RiskMeter({ score = 0, classification = 'Safe', confidence = 0.95 }) {
  let colorHex = '#00e676';
  let badgeClass = 'risk-safe';
  let Icon = ShieldCheck;
  let summaryText = 'This URL exhibits no major phishing indicators.';

  if (classification === 'Phishing' || score >= 70) {
    colorHex = '#ff0055';
    badgeClass = 'risk-phishing';
    Icon = AlertOctagon;
    summaryText = 'High probability phishing threat detected! Avoid visiting or entering credentials.';
  } else if (classification === 'Suspicious' || score >= 30) {
    colorHex = '#ff9900';
    badgeClass = 'risk-suspicious';
    Icon = AlertTriangle;
    summaryText = 'Elevated risk factors detected. Proceed with caution.';
  }

  // Radial SVG calculation
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-6 cyber-card rounded-2xl border text-center relative overflow-hidden">
      
      {/* Background Subtle Radial Glow */}
      <div 
        className="absolute inset-0 opacity-10 blur-3xl pointer-events-none" 
        style={{ backgroundColor: colorHex }}
      />

      <div className="relative flex items-center justify-center mb-4">
        {/* SVG Gauge */}
        <svg className="w-40 h-40 transform -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="10"
            className="text-slate-800"
            fill="transparent"
          />
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke={colorHex}
            strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Inner Score Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold tracking-tight text-white">
            {score}
          </span>
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest">
            / 100 RISK
          </span>
        </div>
      </div>

      {/* Classification Badge */}
      <div className={`inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border text-sm font-bold tracking-wide uppercase mb-3 ${badgeClass}`}>
        <Icon className="w-4 h-4" />
        <span>{classification}</span>
      </div>

      {/* Confidence Indicator */}
      <div className="w-full max-w-xs mt-2 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
        <div className="flex justify-between items-center text-xs mb-1.5 font-mono">
          <span className="text-slate-400">ML Confidence</span>
          <span className="text-cyan-400 font-bold">{(confidence * 100).toFixed(0)}%</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-cyan-400 to-blue-500 h-1.5 rounded-full transition-all duration-700" 
            style={{ width: `${confidence * 100}%` }}
          />
        </div>
      </div>

      <p className="text-xs text-slate-400 mt-3 max-w-xs">
        {summaryText}
      </p>

    </div>
  );
}

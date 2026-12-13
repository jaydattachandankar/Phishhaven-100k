import React from 'react';
import { AlertCircle, ArrowUpRight, ArrowDownRight, Sparkles } from 'lucide-react';

export default function ExplanationCard({ reasons = [], explanations = [] }) {
  return (
    <div className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-6">
      
      {/* Header */}
      <div className="flex items-center space-x-3 pb-3 border-b border-slate-800/80">
        <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-100 text-base">Explainable AI (XAI) Analysis</h3>
          <p className="text-xs text-slate-400">Model decision breakdown & primary risk contributors</p>
        </div>
      </div>

      {/* Human Readable Reasons */}
      <div>
        <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-3">
          Primary Risk Reasons
        </h4>
        <ul className="space-y-2.5">
          {reasons.map((reason, idx) => (
            <li key={idx} className="flex items-start space-x-2.5 text-xs text-slate-300 bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60">
              <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Feature Influence Grid */}
      {explanations.length > 0 && (
        <div>
          <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-3">
            Top Feature Contributions
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {explanations.map((exp, idx) => {
              const isRisk = exp.impact === 'high_risk' || exp.impact === 'medium_risk';
              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                    isRisk
                      ? 'bg-rose-950/20 border-rose-500/20 text-rose-200'
                      : 'bg-emerald-950/20 border-emerald-500/20 text-emerald-200'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 pr-2">
                    {isRisk ? (
                      <ArrowUpRight className="w-4 h-4 text-rose-400 flex-shrink-0" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    )}
                    <span className="font-medium">{exp.description}</span>
                  </div>
                  <span className={`font-mono text-[11px] font-bold ${isRisk ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {exp.contribution > 0 ? `+${exp.contribution}` : exp.contribution}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}

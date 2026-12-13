import React from 'react';
import { Link, ShieldCheck, ShieldAlert } from 'lucide-react';

export default function RedirectChain({ chain = [] }) {
  if (!chain || chain.length === 0) return null;

  return (
    <div className="cyber-card p-6 rounded-2xl border border-slate-800 space-y-4">
      <div className="flex items-center space-x-3 pb-3 border-b border-slate-800/80">
        <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
          <Link className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-100 text-base">Redirect & Resolution Chain</h3>
          <p className="text-xs text-slate-400">
            {chain.length > 1 ? `URL undergoes ${chain.length - 1} redirect hop(s)` : 'Direct link resolution (0 redirects)'}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {chain.map((hop, idx) => (
          <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 gap-2">
            
            <div className="flex items-center space-x-3 text-xs overflow-hidden">
              <span className="font-mono bg-slate-800 px-2 py-0.5 rounded text-slate-400 text-[11px] flex-shrink-0">
                Step {hop.step}
              </span>
              <span className="font-mono text-cyan-300 truncate max-w-md" title={hop.url}>
                {hop.url}
              </span>
            </div>

            <div className="flex items-center space-x-2 text-xs flex-shrink-0">
              <span className={`px-2 py-0.5 rounded font-mono font-bold text-[11px] ${
                hop.status_code >= 200 && hop.status_code < 300
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : hop.status_code >= 300 && hop.status_code < 400
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              }`}>
                HTTP {hop.status_code}
              </span>

              {hop.safe ? (
                <span className="flex items-center space-x-1 text-emerald-400 text-[11px] bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>SSRF Safe</span>
                </span>
              ) : (
                <span className="flex items-center space-x-1 text-rose-400 text-[11px] bg-rose-950/40 px-2 py-0.5 rounded border border-rose-800/40">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{hop.reason || 'Blocked'}</span>
                </span>
              )}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}

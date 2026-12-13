import React from 'react';

export default function BenchmarkSection() {
  const rows = [
    { name: 'XGBoost', acc: '0.7042 (70.42%)', prec: '0.7005', rec: '0.7042', f1: '0.6458', auc: '0.7902' },
    { name: 'LightGBM', acc: '0.7030 (70.30%)', prec: '0.6953', rec: '0.7030', f1: '0.6452', auc: '0.7898' },
    { name: 'CatBoost', acc: '0.7051 (70.51%)', prec: '0.7045', rec: '0.7051', f1: '0.6488', auc: '0.7905' },
    { name: 'Random Forest', acc: '0.7043 (70.43%)', prec: '0.7029', rec: '0.7043', f1: '0.6460', auc: '0.7899' },
    { name: 'AdaBoost', acc: '0.6816 (68.16%)', prec: '0.6055', rec: '0.6816', f1: '0.6055', auc: '0.7534' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="rounded-2xl border border-slate-700/80 bg-slate-900/90 p-6 shadow-2xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-cyan-400">
              1,00,000-URL Model Benchmark &amp; ROC Curve
            </h2>
            <p className="text-sm text-slate-400">
              70,000 Valid (50,000 Safe + 20,000 Suspicious) &amp; 30,000 Phishing — 80/20 Split
            </p>
          </div>
          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            5 Ensemble &amp; Boosting Models Evaluated
          </span>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-700 bg-slate-800/80 p-4">
            <div className="text-xs uppercase text-slate-400">Safe URLs (Class 0)</div>
            <div className="text-2xl font-extrabold text-emerald-400">50,000</div>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-800/80 p-4">
            <div className="text-xs uppercase text-slate-400">Suspicious URLs (Class 1)</div>
            <div className="text-2xl font-extrabold text-amber-400">20,000</div>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-800/80 p-4">
            <div className="text-xs uppercase text-slate-400">Phishing URLs (Class 2)</div>
            <div className="text-2xl font-extrabold text-rose-400">30,000</div>
          </div>
        </div>

        <div className="mb-6 overflow-x-auto rounded-xl border border-slate-700">
          <table className="w-full text-left text-sm text-slate-200">
            <thead className="bg-slate-800 text-xs uppercase text-cyan-300">
              <tr>
                <th className="px-4 py-3">Algorithm</th>
                <th className="px-4 py-3">Exact Accuracy</th>
                <th className="px-4 py-3">Precision</th>
                <th className="px-4 py-3">Recall</th>
                <th className="px-4 py-3">F1-Score</th>
                <th className="px-4 py-3">Macro ROC-AUC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/60">
              {rows.map((r) => (
                <tr key={r.name} className="hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-semibold text-white">{r.name}</td>
                  <td className="px-4 py-3 font-mono text-emerald-400">{r.acc}</td>
                  <td className="px-4 py-3 font-mono">{r.prec}</td>
                  <td className="px-4 py-3 font-mono">{r.rec}</td>
                  <td className="px-4 py-3 font-mono">{r.f1}</td>
                  <td className="px-4 py-3 font-mono text-cyan-300">{r.auc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-950/80 p-4 text-center">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-300">
            3-Class ROC Curve Comparison (Safe vs Suspicious vs Phishing)
          </h3>
          <img
            src="./roc_curve_3class_100k.png"
            alt="3-Class ROC Curve"
            className="mx-auto max-h-[420px] rounded-lg border border-slate-800"
          />
        </div>
      </div>
    </div>
  );
}

import pandas as pd

df = pd.read_csv("models/benchmark_3class_100k.csv")
rows = ""
for idx, r in df.iterrows():
    badge = '<span class="badge best">Top Model</span>' if idx == 0 else '<span class="badge">3-Class 100K</span>'
    rows += f"""
    <tr>
        <td><strong>{r['Algorithm']}</strong> {badge}</td>
        <td>{r['Exact Accuracy']}</td>
        <td>{r['Weighted Precision']}</td>
        <td>{r['Weighted Recall']}</td>
        <td>{r['Weighted F1-Score']}</td>
        <td>{r['Macro ROC-AUC']}</td>
        <td class="cm">{r['Confusion Matrix (Safe/Susp/Phish)']}</td>
    </tr>"""

html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>PhishHaven 2.0 — 3-Class Benchmark (Safe / Suspicious / Phishing)</title>
<style>
  body {{ font-family: 'Segoe UI', sans-serif; background: #0f172a; color: #f8fafc; padding: 32px; }}
  .container {{ max-width: 1180px; margin: 0 auto; }}
  h1 {{ color: #38bdf8; margin-bottom: 4px; }}
  p {{ color: #94a3b8; margin-top: 0; margin-bottom: 22px; }}
  .cards {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; margin-bottom: 24px; }}
  .card {{ background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 16px; }}
  .card h3 {{ margin: 0 0 6px 0; font-size: 12px; text-transform: uppercase; color: #94a3b8; }}
  .card .val {{ font-size: 24px; font-weight: bold; color: #22c55e; }}
  .card .val.warn {{ color: #f59e0b; }}
  .card .val.danger {{ color: #ef4444; }}
  table {{ width: 100%; border-collapse: collapse; background: #1e293b; border-radius: 12px; overflow: hidden; margin-bottom: 28px; }}
  th, td {{ padding: 12px 14px; text-align: left; border-bottom: 1px solid #334155; }}
  th {{ background: #0284c7; color: #fff; }}
  .badge {{ background: #334155; font-size: 11px; padding: 3px 8px; border-radius: 999px; margin-left: 6px; }}
  .badge.best {{ background: #16a34a; }}
  .cm {{ font-family: Consolas, monospace; font-size: 12px; color: #cbd5e1; }}
  .roc-box {{ background: #1e293b; padding: 20px; border-radius: 12px; text-align: center; border: 1px solid #334155; }}
  .roc-box img {{ max-width: 100%; border-radius: 8px; }}
</style>
</head>
<body>
<div class="container">
  <h1>PhishHaven 2.0 — 3-Class Benchmark Results</h1>
  <p>1,00,000 URLs: 70,000 Valid (50,000 Safe + 20,000 Suspicious) &amp; 30,000 Phishing — 80/20 Train-Test Split</p>
  <div class="cards">
    <div class="card"><h3>Safe URLs (Class 0)</h3><div class="val">50,000</div></div>
    <div class="card"><h3>Suspicious URLs (Class 1)</h3><div class="val warn">20,000</div></div>
    <div class="card"><h3>Phishing URLs (Class 2)</h3><div class="val danger">30,000</div></div>
    <div class="card"><h3>Best Exact Accuracy</h3><div class="val">{df['Exact Accuracy'].max()}</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Algorithm</th>
        <th>Exact Accuracy</th>
        <th>Precision</th>
        <th>Recall</th>
        <th>F1-Score</th>
        <th>Macro ROC-AUC</th>
        <th>3x3 Confusion Matrix</th>
      </tr>
    </thead>
    <tbody>{rows}</tbody>
  </table>
  <div class="roc-box">
    <h3>3-Class ROC Curve Comparison (Safe vs Suspicious vs Phishing)</h3>
    <img src="models/roc_curve_3class_100k.png" alt="3-Class ROC Curve" />
  </div>
</div>
</body>
</html>"""

with open("benchmark.html", "w", encoding="utf-8") as f:
    f.write(html)
with open("frontend/public/benchmark.html", "w", encoding="utf-8") as f:
    f.write(html.replace("models/roc_curve_3class_100k.png", "roc_curve_3class_100k.png"))

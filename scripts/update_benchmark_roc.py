import pandas as pd

df = pd.read_csv("models/exact_benchmark_100k.csv")
rows = ""
for idx, r in df.iterrows():
    badge = '<span class="badge best">Top Model</span>' if idx == 0 else '<span class="badge">100K Trained</span>'
    rows += f"""
    <tr>
        <td><strong>{r['Algorithm']}</strong> {badge}</td>
        <td>{r['Exact Accuracy']}</td>
        <td>{r['Exact Precision']}</td>
        <td>{r['Exact Recall']}</td>
        <td>{r['Exact F1-Score']}</td>
        <td>{r['Exact ROC-AUC']}</td>
        <td>{r['Misclassified']} / 20,000</td>
    </tr>"""

html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>PhishHaven 2.0 — Exact Benchmark & ROC Curve</title>
<style>
  body {{ font-family: 'Segoe UI', sans-serif; background: #0f172a; color: #f8fafc; padding: 32px; }}
  .container {{ max-width: 1100px; margin: 0 auto; }}
  h1 {{ color: #38bdf8; margin-bottom: 4px; }}
  p {{ color: #94a3b8; margin-top: 0; }}
  table {{ width: 100%; border-collapse: collapse; background: #1e293b; border-radius: 12px; overflow: hidden; margin-bottom: 28px; }}
  th, td {{ padding: 12px 15px; text-align: left; border-bottom: 1px solid #334155; }}
  th {{ background: #0284c7; color: #fff; }}
  .badge {{ background: #334155; font-size: 11px; padding: 3px 8px; border-radius: 999px; margin-left: 6px; }}
  .badge.best {{ background: #16a34a; }}
  .roc-box {{ background: #1e293b; padding: 20px; border-radius: 12px; text-align: center; border: 1px solid #334155; }}
  .roc-box img {{ max-width: 100%; border-radius: 8px; }}
</style>
</head>
<body>
<div class="container">
  <h1>PhishHaven 2.0 — Exact Accuracy & ROC Curve</h1>
  <p>1,00,000 Balanced URLs (80,000 Train / 20,000 Test Split) — 6-Decimal Precision</p>
  <table>
    <thead>
      <tr>
        <th>Algorithm</th>
        <th>Exact Accuracy</th>
        <th>Exact Precision</th>
        <th>Exact Recall</th>
        <th>Exact F1-Score</th>
        <th>Exact ROC-AUC</th>
        <th>Errors (Test Set)</th>
      </tr>
    </thead>
    <tbody>{rows}</tbody>
  </table>
  <div class="roc-box">
    <h3>ROC Curve Comparison (All 5 Algorithms)</h3>
    <img src="models/roc_curve_100k.png" alt="ROC Curve 100K URLs" />
  </div>
</div>
</body>
</html>"""

with open("benchmark.html", "w", encoding="utf-8") as f:
    f.write(html)
with open("frontend/public/benchmark.html", "w", encoding="utf-8") as f:
    f.write(html.replace("models/roc_curve_100k.png", "roc_curve_100k.png"))

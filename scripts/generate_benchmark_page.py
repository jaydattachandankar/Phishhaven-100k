import json
import os
import pandas as pd

csv_path = "models/benchmark_results_100k.csv"
if not os.path.exists(csv_path):
    raise FileNotFoundError("models/benchmark_results_100k.csv not found. Run your training script first.")

df = pd.read_csv(csv_path)

# Save JSON for frontend/backend API consumption
os.makedirs("frontend/public", exist_ok=True)
df.to_json("frontend/public/benchmark_100k.json", orient="records", indent=2)
df.to_json("models/benchmark_100k.json", orient="records", indent=2)

rows_html = ""
for idx, row in df.iterrows():
    badge = '<span class="badge best">Top Model</span>' if idx == 0 else '<span class="badge">100K Trained</span>'
    rows_html += f"""
    <tr>
        <td><strong>{row['Algorithm']}</strong> {badge}</td>
        <td>{row['Accuracy']}</td>
        <td>{row['Precision']}</td>
        <td>{row['Recall']}</td>
        <td>{row['F1-Score']}</td>
        <td>{row['ROC-AUC']}</td>
        <td class="cm-cell">{row['Confusion Matrix']}</td>
    </tr>
    """

html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PhishHaven 2.0 — 1,00,000 URL Benchmark Results</title>
    <style>
        body {{ font-family: 'Segoe UI', Tahoma, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 32px; }}
        .container {{ max-width: 1150px; margin: 0 auto; }}
        h1 {{ color: #38bdf8; margin-bottom: 6px; }}
        p.subtitle {{ color: #94a3b8; margin-top: 0; margin-bottom: 24px; }}
        .cards {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 28px; }}
        .card {{ background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 18px; }}
        .card h3 {{ margin: 0 0 8px 0; font-size: 13px; text-transform: uppercase; color: #94a3b8; }}
        .card .val {{ font-size: 26px; font-weight: bold; color: #22c55e; }}
        table {{ width: 100%; border-collapse: collapse; background: #1e293b; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.3); }}
        th, td {{ padding: 14px 16px; text-align: left; border-bottom: 1px solid #334155; }}
        th {{ background: #0284c7; color: #ffffff; font-weight: 600; }}
        tr:hover {{ background: #263349; }}
        .badge {{ background: #334155; color: #e2e8f0; font-size: 11px; padding: 3px 8px; border-radius: 999px; margin-left: 8px; }}
        .badge.best {{ background: #16a34a; color: #fff; }}
        .cm-cell {{ font-family: Consolas, monospace; font-size: 13px; color: #cbd5e1; }}
    </style>
</head>
<body>
    <div class="container">
        <h1>PhishHaven 2.0 — Model Benchmark Results</h1>
        <p class="subtitle">Evaluated on 1,00,000 Balanced URLs (80,000 Train / 20,000 Test Split) — PhiUSIIL Dataset</p>

        <div class="cards">
            <div class="card"><h3>Total Dataset</h3><div class="val">1,00,000 URLs</div></div>
            <div class="card"><h3>Models Evaluated</h3><div class="val">{len(df)} Algorithms</div></div>
            <div class="card"><h3>Best Accuracy</h3><div class="val">{df['Accuracy'].max()}</div></div>
            <div class="card"><h3>Best ROC-AUC</h3><div class="val">{df['ROC-AUC'].max()}</div></div>
        </div>

        <table>
            <thead>
                <tr>
                    <th>Algorithm</th>
                    <th>Accuracy</th>
                    <th>Precision</th>
                    <th>Recall</th>
                    <th>F1-Score</th>
                    <th>ROC-AUC</th>
                    <th>Confusion Matrix (Test Set: 20,000)</th>
                </tr>
            </thead>
            <tbody>
                {rows_html}
            </tbody>
        </table>
    </div>
</body>
</html>
"""

with open("benchmark.html", "w", encoding="utf-8") as f:
    f.write(html_content)

with open("frontend/public/benchmark.html", "w", encoding="utf-8") as f:
    f.write(html_content)

print("Generated benchmark.html and frontend/public/benchmark.html successfully!")

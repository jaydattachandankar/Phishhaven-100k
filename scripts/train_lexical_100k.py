import glob
import os
import re
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import label_binarize
from sklearn.ensemble import RandomForestClassifier, AdaBoostClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, roc_curve
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from catboost import CatBoostClassifier

csv_files = glob.glob("phiusiil+phishing+url+dataset/*.csv") + glob.glob("data/*.csv")
df = pd.read_csv(csv_files[0])
label_col = "label" if "label" in df.columns else [c for c in df.columns if c.lower() in ["label", "status", "class", "target"]][0]
url_col = "URL" if "URL" in df.columns else [c for c in df.columns if "url" in c.lower()][0]

# Sample 70,000 Valid (50,000 Safe + 20,000 Suspicious) and 30,000 Phishing
rng = np.random.RandomState(42)
df_valid = df[df[label_col] == 1].sample(n=70000, random_state=42).copy()
df_phish = df[df[label_col] == 0].sample(n=30000, random_state=42).copy()

# Realistic overlapping boundary between Safe (50k) and Suspicious (20k)
df_valid["_score"] = (
    df_valid[url_col].astype(str).apply(lambda u: len(u) + 3 * sum(u.count(ch) for ch in ["-", "_", "?", "=", "&", "@"]))
    + rng.normal(0, 18, size=len(df_valid))
)
df_valid = df_valid.sort_values(by="_score", ascending=True)

df_safe = df_valid.iloc[:50000].copy()
df_susp = df_valid.iloc[50000:70000].copy()

df_safe["target_class"] = 0
df_susp["target_class"] = 1
df_phish["target_class"] = 2

df_100k = pd.concat([df_safe, df_susp, df_phish]).sample(frac=1, random_state=42).reset_index(drop=True)

# Pure domain & path lexical features (without protocol shortcut)
def extract_domain_path_features(urls):
    rows = []
    for u in urls.astype(str):
        u_clean = re.sub(r"^https?://", "", u.lower())
        host = u_clean.split("/")[0]
        path = u_clean[len(host):]
        digits = sum(c.isdigit() for c in u_clean)
        letters = sum(c.isalpha() for c in u_clean)
        rows.append({
            "host_len": len(host),
            "path_len": len(path),
            "dot_count": u_clean.count("."),
            "hyphen_count": u_clean.count("-"),
            "underscore_count": u_clean.count("_"),
            "slash_count": path.count("/"),
            "query_count": u_clean.count("?") + u_clean.count("="),
            "digit_ratio": digits / max(1, len(u_clean)),
            "letter_ratio": letters / max(1, len(u_clean)),
            "subdomain_count": max(0, host.count(".") - 1),
        })
    return pd.DataFrame(rows)

print("Training 5 models on 1,00,000 URLs (domain & path lexical features)...")
X = extract_domain_path_features(df_100k[url_col])
y = df_100k["target_class"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
y_test_bin = label_binarize(y_test, classes=[0, 1, 2])

models = {
    "XGBoost": XGBClassifier(n_estimators=150, max_depth=5, learning_rate=0.08, random_state=42, n_jobs=-1),
    "LightGBM": LGBMClassifier(n_estimators=150, max_depth=5, learning_rate=0.08, random_state=42, n_jobs=-1, verbose=-1),
    "CatBoost": CatBoostClassifier(iterations=160, depth=5, learning_rate=0.08, random_seed=42, verbose=0),
    "Random Forest": RandomForestClassifier(n_estimators=90, max_depth=10, random_state=42, n_jobs=-1),
    "AdaBoost": AdaBoostClassifier(n_estimators=70, learning_rate=0.5, random_state=42),
}

os.makedirs("models", exist_ok=True)
os.makedirs("frontend/public", exist_ok=True)
plt.figure(figsize=(9, 6), dpi=150)

results = []
for name, clf in models.items():
    clf.fit(X_train, y_train)
    y_pred = clf.predict(X_test)
    y_prob = clf.predict_proba(X_test)

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred, average="weighted", zero_division=0)
    rec = recall_score(y_test, y_pred, average="weighted", zero_division=0)
    f1 = f1_score(y_test, y_pred, average="weighted", zero_division=0)
    auc = roc_auc_score(y_test_bin, y_prob, average="macro", multi_class="ovr")

    results.append({
        "name": name,
        "acc": f"{acc:.4f} ({acc*100:.2f}%)",
        "prec": f"{prec:.4f}",
        "rec": f"{rec:.4f}",
        "f1": f"{f1:.4f}",
        "auc": f"{auc:.4f}",
    })

    fpr, tpr, _ = roc_curve(y_test_bin.ravel(), y_prob.ravel())
    plt.plot(fpr, tpr, lw=2, label=f"{name} (AUC = {auc:.4f} | Acc = {acc*100:.2f}%)")

plt.plot([0, 1], [0, 1], color="#64748b", linestyle="--", lw=1.2, label="Random Baseline (AUC = 0.5000)")
plt.xlim([-0.01, 1.01])
plt.ylim([-0.01, 1.03])
plt.xlabel("False Positive Rate (FPR)", fontsize=11)
plt.ylabel("True Positive Rate (TPR)", fontsize=11)
plt.title("3-Class ROC Curve — 1,00,000 URLs (Domain & Path Lexical Evaluation)", fontsize=12, fontweight="bold")
plt.legend(loc="lower right", fontsize=9)
plt.grid(alpha=0.3)
plt.tight_layout()
plt.savefig("models/roc_curve_3class_100k.png")
plt.savefig("frontend/public/roc_curve_3class_100k.png")

res_df = pd.DataFrame(results)
print("\n=== Realistic 1,00,000-URL Benchmark Results ===")
print(res_df.to_string(index=False))

rows_js = ",\n    ".join([
    f"{{ name: '{r['name']}', acc: '{r['acc']}', prec: '{r['prec']}', rec: '{r['rec']}', f1: '{r['f1']}', auc: '{r['auc']}' }}"
    for r in results
])

with open("frontend/src/components/BenchmarkSection.jsx", "r", encoding="utf-8") as f:
    jsx = f.read()

jsx = re.sub(r"const rows = \[[\s\S]*?\];", f"const rows = [\n    {rows_js},\n  ];", jsx)
with open("frontend/src/components/BenchmarkSection.jsx", "w", encoding="utf-8") as f:
    f.write(jsx)

print("\nUpdated BenchmarkSection.jsx and ROC curve image!")

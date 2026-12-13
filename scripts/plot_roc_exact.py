import glob
import os
import joblib
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    roc_curve,
    confusion_matrix,
)

# 1. Load dataset & recreate the exact 20,000-URL test split
csv_files = glob.glob("phiusiil+phishing+url+dataset/*.csv") + glob.glob("data/*.csv")
df = pd.read_csv(csv_files[0])

label_col = "label" if "label" in df.columns else [c for c in df.columns if c.lower() in ["label", "status", "class", "target"]][0]
df_0 = df[df[label_col] == 0].sample(n=min(50000, len(df[df[label_col] == 0])), random_state=42)
df_1 = df[df[label_col] == 1].sample(n=min(50000, len(df[df[label_col] == 1])), random_state=42)
df_100k = pd.concat([df_0, df_1]).sample(frac=1, random_state=42).reset_index(drop=True)

model_files = {
    "XGBoost": "models/phishhaven_xgboost_100k.pkl",
    "Random Forest": "models/phishhaven_random_forest_100k.pkl",
    "AdaBoost": "models/phishhaven_adaboost_100k.pkl",
    "LightGBM": "models/phishhaven_lightgbm_100k.pkl",
    "CatBoost": "models/phishhaven_catboost_100k.pkl",
}

plt.figure(figsize=(9, 6), dpi=150)
exact_rows = []

for name, path in model_files.items():
    if not os.path.exists(path):
        continue
    bundle = joblib.load(path)
    clf = bundle["model"]
    features = bundle["features"]

    X = df_100k[features]
    y = df_100k[label_col]
    _, X_test, _, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    y_pred = clf.predict(X_test)
    y_prob = clf.predict_proba(X_test)[:, 1]
    cm = confusion_matrix(y_test, y_pred)

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred)
    rec = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    auc = roc_auc_score(y_test, y_prob)

    exact_rows.append({
        "Algorithm": name,
        "Exact Accuracy": f"{acc:.6f}",
        "Exact Precision": f"{prec:.6f}",
        "Exact Recall": f"{rec:.6f}",
        "Exact F1-Score": f"{f1:.6f}",
        "Exact ROC-AUC": f"{auc:.6f}",
        "Misclassified": int(cm[0][1] + cm[1][0]),
    })

    fpr, tpr, _ = roc_curve(y_test, y_prob)
    plt.plot(fpr, tpr, lw=2, label=f"{name} (AUC = {auc:.6f})")

# Plot diagonal random-guess baseline
plt.plot([0, 1], [0, 1], color="#64748b", linestyle="--", lw=1.2, label="Random Classifier (AUC = 0.500000)")
plt.xlim([-0.01, 1.01])
plt.ylim([-0.01, 1.03])
plt.xlabel("False Positive Rate (FPR)", fontsize=11)
plt.ylabel("True Positive Rate (TPR)", fontsize=11)
plt.title("ROC Curve Comparison — 5 Models on 1,00,000 URLs (20,000 Test Set)", fontsize=12, fontweight="bold")
plt.legend(loc="lower right", fontsize=9)
plt.grid(alpha=0.3)
plt.tight_layout()

os.makedirs("frontend/public", exist_ok=True)
plt.savefig("models/roc_curve_100k.png")
plt.savefig("frontend/public/roc_curve_100k.png")

exact_df = pd.DataFrame(exact_rows)
print("\n=== Exact Unrounded Metrics (6 Decimal Places) ===")
print(exact_df.to_string(index=False))
exact_df.to_csv("models/exact_benchmark_100k.csv", index=False)

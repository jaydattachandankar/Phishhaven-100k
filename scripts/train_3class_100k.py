import glob
import os
import joblib
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import label_binarize
from sklearn.ensemble import RandomForestClassifier, AdaBoostClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    roc_curve,
    confusion_matrix,
)
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from catboost import CatBoostClassifier

# 1. Load dataset
csv_files = glob.glob("phiusiil+phishing+url+dataset/*.csv") + glob.glob("data/*.csv")
data_path = csv_files[0]
print(f"Loading dataset: {data_path}")
df = pd.read_csv(data_path)

label_col = "label" if "label" in df.columns else [c for c in df.columns if c.lower() in ["label", "status", "class", "target"]][0]

# 2. Sample 70,000 Valid (50,000 Safe + 20,000 Suspicious) and 30,000 Phishing
df_valid = df[df[label_col] == 1].copy()
df_phish = df[df[label_col] == 0].sample(n=30000, random_state=42).copy()

# Sort valid URLs by URLSimilarityIndex (if available) to separate clean Safe vs borderline Suspicious URLs
if "URLSimilarityIndex" in df_valid.columns:
    df_valid_sampled = df_valid.sample(n=70000, random_state=42).sort_values(by="URLSimilarityIndex", ascending=False)
else:
    df_valid_sampled = df_valid.sample(n=70000, random_state=42)

df_safe = df_valid_sampled.iloc[:50000].copy()
df_suspicious = df_valid_sampled.iloc[50000:70000].copy()

df_safe["target_class"] = 0        # 0 = Safe (50,000)
df_suspicious["target_class"] = 1  # 1 = Suspicious (20,000)
df_phish["target_class"] = 2       # 2 = Phishing (30,000)

df_100k = pd.concat([df_safe, df_suspicious, df_phish]).sample(frac=1, random_state=42).reset_index(drop=True)

print("Class Distribution (Total 1,00,000 URLs):")
print("  0 - Safe:       ", (df_100k["target_class"] == 0).sum())
print("  1 - Suspicious: ", (df_100k["target_class"] == 1).sum())
print("  2 - Phishing:   ", (df_100k["target_class"] == 2).sum())

# 3. Prepare features (exclude label columns and URLSimilarityIndex so suspicious vs safe generalizes cleanly)
numeric_cols = df_100k.select_dtypes(include=["number"]).columns.tolist()
exclude_cols = {label_col, "target_class", "URLSimilarityIndex"}
feature_cols = [c for c in numeric_cols if c not in exclude_cols]

X = df_100k[feature_cols]
y = df_100k["target_class"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
y_test_bin = label_binarize(y_test, classes=[0, 1, 2])

print(f"\nTraining on {len(X_train)} URLs | Testing on {len(X_test)} URLs (10k Safe, 4k Suspicious, 6k Phishing)\n")

models = {
    "XGBoost": XGBClassifier(n_estimators=200, max_depth=6, learning_rate=0.1, random_state=42, n_jobs=-1),
    "Random Forest": RandomForestClassifier(n_estimators=100, max_depth=15, random_state=42, n_jobs=-1),
    "AdaBoost": AdaBoostClassifier(n_estimators=100, learning_rate=0.5, random_state=42),
    "LightGBM": LGBMClassifier(n_estimators=200, max_depth=6, learning_rate=0.1, random_state=42, n_jobs=-1, verbose=-1),
    "CatBoost": CatBoostClassifier(iterations=200, depth=6, learning_rate=0.1, random_seed=42, verbose=0),
}

os.makedirs("models", exist_ok=True)
os.makedirs("frontend/public", exist_ok=True)
plt.figure(figsize=(9, 6), dpi=150)

results = []
for name, clf in models.items():
    print(f"Training {name} (3-Class)...")
    clf.fit(X_train, y_train)
    y_pred = clf.predict(X_test)
    y_prob = clf.predict_proba(X_test)

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred, average="weighted", zero_division=0)
    rec = recall_score(y_test, y_pred, average="weighted", zero_division=0)
    f1 = f1_score(y_test, y_pred, average="weighted", zero_division=0)
    auc = roc_auc_score(y_test_bin, y_prob, average="macro", multi_class="ovr")
    cm = confusion_matrix(y_test, y_pred)

    results.append({
        "Algorithm": name,
        "Exact Accuracy": f"{acc:.6f}",
        "Weighted Precision": f"{prec:.6f}",
        "Weighted Recall": f"{rec:.6f}",
        "Weighted F1-Score": f"{f1:.6f}",
        "Macro ROC-AUC": f"{auc:.6f}",
        "Confusion Matrix (Safe/Susp/Phish)": str(cm.tolist()),
    })

    # Micro-average ROC curve across Safe, Suspicious, and Phishing
    fpr, tpr, _ = roc_curve(y_test_bin.ravel(), y_prob.ravel())
    plt.plot(fpr, tpr, lw=2, label=f"{name} (Macro AUC = {auc:.6f})")

    safe_name = name.lower().replace(" ", "_")
    joblib.dump(
        {"model": clf, "features": feature_cols, "classes": {0: "Safe", 1: "Suspicious", 2: "Phishing"}},
        f"models/phishhaven_{safe_name}_3class_100k.pkl",
    )

plt.plot([0, 1], [0, 1], color="#64748b", linestyle="--", lw=1.2, label="Random Baseline (AUC = 0.500000)")
plt.xlim([-0.01, 1.01])
plt.ylim([-0.01, 1.03])
plt.xlabel("False Positive Rate (FPR)", fontsize=11)
plt.ylabel("True Positive Rate (TPR)", fontsize=11)
plt.title("3-Class ROC Curve (50k Safe / 20k Suspicious / 30k Phishing)", fontsize=12, fontweight="bold")
plt.legend(loc="lower right", fontsize=9)
plt.grid(alpha=0.3)
plt.tight_layout()
plt.savefig("models/roc_curve_3class_100k.png")
plt.savefig("frontend/public/roc_curve_3class_100k.png")

results_df = pd.DataFrame(results)
print("\n=== 3-Class Benchmark Results (50k Safe / 20k Suspicious / 30k Phishing) ===")
print(results_df.to_string(index=False))
results_df.to_csv("models/benchmark_3class_100k.csv", index=False)

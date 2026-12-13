import glob
import os
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix
from lightgbm import LGBMClassifier
from catboost import CatBoostClassifier

csv_files = glob.glob("phiusiil+phishing+url+dataset/*.csv") + glob.glob("data/*.csv")
data_path = csv_files[0]
print(f"Loading dataset: {data_path}")
df = pd.read_csv(data_path)

label_col = "label" if "label" in df.columns else [c for c in df.columns if c.lower() in ["label", "status", "class", "target"]][0]

df_0 = df[df[label_col] == 0].sample(n=min(50000, len(df[df[label_col] == 0])), random_state=42)
df_1 = df[df[label_col] == 1].sample(n=min(50000, len(df[df[label_col] == 1])), random_state=42)
df_100k = pd.concat([df_0, df_1]).sample(frac=1, random_state=42).reset_index(drop=True)

numeric_cols = df_100k.select_dtypes(include=["number"]).columns.tolist()
feature_cols = [c for c in numeric_cols if c != label_col]

X = df_100k[feature_cols]
y = df_100k[label_col]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
print(f"Training 2 more models on {len(X_train)} URLs | Testing on {len(X_test)} URLs\n")

models = {
    "LightGBM": LGBMClassifier(n_estimators=200, max_depth=6, learning_rate=0.1, random_state=42, n_jobs=-1, verbose=-1),
    "CatBoost": CatBoostClassifier(iterations=200, depth=6, learning_rate=0.1, random_seed=42, verbose=0)
}

os.makedirs("models", exist_ok=True)
results = []

for name, clf in models.items():
    print(f"Training {name}...")
    clf.fit(X_train, y_train)
    y_pred = clf.predict(X_test)
    y_prob = clf.predict_proba(X_test)[:, 1]
    cm = confusion_matrix(y_test, y_pred)

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred)
    rec = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    auc = roc_auc_score(y_test, y_prob)

    results.append({
        "Algorithm": name,
        "Accuracy": f"{acc:.4f}",
        "Precision": f"{prec:.4f}",
        "Recall": f"{rec:.4f}",
        "F1-Score": f"{f1:.4f}",
        "ROC-AUC": f"{auc:.4f}",
        "Confusion Matrix": f"TN={cm[0][0]}, FP={cm[0][1]}, FN={cm[1][0]}, TP={cm[1][1]}"
    })

    save_path = f"models/phishhaven_{name.lower()}_100k.pkl"
    joblib.dump({"model": clf, "features": feature_cols}, save_path)

print("\n=== Additional 2 Models Benchmark (1,00,000 URLs) ===")
results_df = pd.DataFrame(results)
print(results_df.to_string(index=False))

summary_file = "models/benchmark_results_100k.csv"
if os.path.exists(summary_file):
    old_df = pd.read_csv(summary_file)
    combined_df = pd.concat([old_df, results_df]).drop_duplicates(subset=["Algorithm"], keep="last")
    combined_df.to_csv(summary_file, index=False)
    print("\n=== Full Combined Benchmark Table ===")
    print(combined_df.to_string(index=False))
else:
    results_df.to_csv(summary_file, index=False)

print("\nSaved LightGBM and CatBoost models to models/!")

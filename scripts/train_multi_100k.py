import glob
import os
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier, AdaBoostClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix
from xgboost import XGBClassifier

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
print(f"Training on {len(X_train)} URLs | Testing on {len(X_test)} URLs\n")

models = {
    "XGBoost": XGBClassifier(n_estimators=200, max_depth=6, learning_rate=0.1, random_state=42, n_jobs=-1),
    "Random_Forest": RandomForestClassifier(n_estimators=100, max_depth=15, random_state=42, n_jobs=-1),
    "AdaBoost": AdaBoostClassifier(n_estimators=100, learning_rate=0.5, random_state=42)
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

print("\n=== Benchmark Comparison (1,00,000 URLs) ===")
results_df = pd.DataFrame(results)
print(results_df.to_string(index=False))
results_df.to_csv("models/benchmark_results_100k.csv", index=False)
print("\nSaved all models and models/benchmark_results_100k.csv!")

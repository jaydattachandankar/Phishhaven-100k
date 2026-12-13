import glob
import os
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
from xgboost import XGBClassifier

csv_files = glob.glob("phiusiil+phishing+url+dataset/*.csv") + glob.glob("data/*.csv")
if not csv_files:
    raise FileNotFoundError("No CSV dataset found in phiusiil+phishing+url+dataset or data folders.")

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

print(f"Training XGBoost on {len(X_train)} URLs with {len(feature_cols)} features...")
model = XGBClassifier(n_estimators=200, max_depth=6, learning_rate=0.1, random_state=42, n_jobs=-1)
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
y_prob = model.predict_proba(X_test)[:, 1]

print("\n--- Evaluation Results (20,000 Test URLs) ---")
print(f"Accuracy:  {accuracy_score(y_test, y_pred):.4f}")
print(f"Precision: {precision_score(y_test, y_pred):.4f}")
print(f"Recall:    {recall_score(y_test, y_pred):.4f}")
print(f"F1-Score:  {f1_score(y_test, y_pred):.4f}")
print(f"ROC-AUC:   {roc_auc_score(y_test, y_prob):.4f}")

os.makedirs("models", exist_ok=True)
joblib.dump({"model": model, "features": feature_cols}, "models/phishhaven_xgb_100k.pkl")
print("\nSuccess! Model saved to models/phishhaven_xgb_100k.pkl")

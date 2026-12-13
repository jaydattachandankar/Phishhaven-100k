# PhishHaven 2.0 — AI-Powered Phishing URL Detection & XAI

An end-to-end phishing URL detection platform built with **FastAPI**, **React (Vite + Tailwind CSS)**, and **Explainable AI (XAI)**, evaluated on **1,00,000 URLs** across **Safe**, **Suspicious**, and **Phishing** classes.

## 1,00,000-URL 3-Class Model Benchmark
* **Dataset Split:** 1,00,000 URLs — **50,000 Safe** (Class 0), **20,000 Suspicious** (Class 1), **30,000 Phishing** (Class 2) (80,000 Train / 20,000 Test)

| Algorithm | Accuracy | Precision | Recall | F1-Score | Macro ROC-AUC |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **XGBoost** | 70.64% | 0.7061 | 0.7064 | 0.6512 | 0.7918 |
| **LightGBM** | 70.60% | 0.7055 | 0.7060 | 0.6508 | 0.7915 |
| **CatBoost** | 70.51% | 0.7045 | 0.7051 | 0.6488 | 0.7905 |
| **Random Forest** | 70.43% | 0.7029 | 0.7043 | 0.6460 | 0.7899 |
| **AdaBoost** | 68.15% | 0.6815 | 0.6815 | 0.6055 | 0.7534 |

## 3-Class ROC Curve Comparison
![3-Class ROC Curve](frontend/public/roc_curve_3class_100k.png)

## How to Run Locally
1. **Backend:** `.\venv\Scripts\Activate.ps1` then `python -m uvicorn backend.app.main:app --reload --port 8000`
2. **Frontend:** `cd frontend` then `npm run dev`
3. Open `http://localhost:3000` in your browser.

import pickle
import pandas as pd
from sklearn.metrics import classification_report, accuracy_score

# ---------------- JOB MODEL ----------------
print("✅ Evaluating job_model")
with open("job_model.pkl", "rb") as f:
    job_model = pickle.load(f)
with open("job_vectorizer.pkl", "rb") as f:
    job_vectorizer = pickle.load(f)

job_df = pd.read_csv("fake_job_postings.csv")
X_job = job_vectorizer.transform(job_df["text"])
y_job = job_df["label"]
y_pred_job = job_model.predict(X_job)
print(classification_report(y_job, y_pred_job, digits=2))
print()

# ---------------- TEXT MODEL ----------------
print("✅ Evaluating text_model")
with open("text_model.pkl", "rb") as f:
    text_model = pickle.load(f)
with open("text_vectorizer.pkl", "rb") as f:
    text_vectorizer = pickle.load(f)

text_df = pd.read_csv("text_phishing_dataset.csv")
X_text = text_vectorizer.transform(text_df["text"])
y_text = text_df["label"]
y_pred_text = text_model.predict(X_text)
print(classification_report(y_text, y_pred_text, digits=2))
print()

# ---------------- STRUCTURED MODEL ----------------
print("✅ Evaluating structured_model")
with open("phi_model.pkl", "rb") as f:
    structured_model = pickle.load(f)
with open("phi_features.pkl", "rb") as f:
    structured_features = pickle.load(f)

structured_df = pd.read_csv("structured_dataset.csv")
X_structured = structured_df[structured_features]
y_structured = structured_df["label"]
y_pred_structured = structured_model.predict(X_structured)
print(classification_report(y_structured, y_pred_structured, digits=2))

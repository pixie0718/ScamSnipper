import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score
import pickle

# Load dataset
df = pd.read_csv("fake_job_postings.csv")
df = df[['title', 'description', 'fraudulent']].dropna()
df['text'] = df['title'] + " " + df['description']

# Train/test split
X_train, X_test, y_train, y_test = train_test_split(df['text'], df['fraudulent'], test_size=0.2, random_state=42)

# TF-IDF + model
vectorizer = TfidfVectorizer(max_features=5000)
X_train_vec = vectorizer.fit_transform(X_train)
X_test_vec = vectorizer.transform(X_test)

model = LogisticRegression()
model.fit(X_train_vec, y_train)

# Predict on test data
y_pred = model.predict(X_test_vec)

# Evaluation metrics
accuracy = accuracy_score(y_test, y_pred)
precision = precision_score(y_test, y_pred)
recall = recall_score(y_test, y_pred)

# Display metrics
print(f"✅ Accuracy: {accuracy * 100:.2f}%")
print(f"✅ Precision: {precision * 100:.2f}%")
print(f"✅ Recall: {recall * 100:.2f}%")

# Save model + vectorizer
with open("job_model.pkl", "wb") as f:
    pickle.dump(model, f)
with open("job_vectorizer.pkl", "wb") as f:
    pickle.dump(vectorizer, f)

print("✅ Job scam detection model saved as job_model.pkl")

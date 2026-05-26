# train_structured_model.py

import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report
import pickle

# Load and prepare dataset
df = pd.read_csv("phishing_dataset.csv")
df = df.drop(columns=["index"], errors='ignore')  # drop if exists

X = df.drop("Result", axis=1)
y = df["Result"]

# Split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train model
model = RandomForestClassifier(n_estimators=150, random_state=42)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
print(classification_report(y_test, y_pred))

# Save model and features
with open("phish_model_new.pkl", "wb") as f:
    pickle.dump(model, f)

with open("phish_features_new.pkl", "wb") as f:
    pickle.dump(X.columns.tolist(), f)

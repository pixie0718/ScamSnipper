# train_phi_model.py
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
import pickle

# Load the dataset
df = pd.read_csv("PhiUSIIL_Phishing_URL_Dataset.csv")

# Drop unnecessary columns (you can tweak based on your CSV's actual structure)
drop_columns = ["FILENAME", "Domain", "TLD", "Title", "URL", "Robots"]
df = df.drop(columns=[col for col in drop_columns if col in df.columns], errors="ignore")

# Define label
label_column = "label"  # ⚠️ Update this if your CSV has a different label column
if label_column not in df.columns:
    raise ValueError(f"Label column '{label_column}' not found in dataset.")

# Separate features and target
X = df.drop(columns=[label_column])
y = df[label_column]

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
print(classification_report(y_test, y_pred))

# Save model and features
with open("phi_model.pkl", "wb") as f:
    pickle.dump(model, f)

with open("phi_features.pkl", "wb") as f:
    pickle.dump(X.columns.tolist(), f)

print("✅ Model and features saved.")

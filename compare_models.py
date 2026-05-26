from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import pandas as pd

app = Flask(__name__)
CORS(app)

# Load models
with open("text_model.pkl", "rb") as f:
    text_model = pickle.load(f)
with open("text_vectorizer.pkl", "rb") as f:
    vectorizer = pickle.load(f)
with open("phi_model.pkl", "rb") as f:
    structured_model = pickle.load(f)
with open("phi_features.pkl", "rb") as f:
    structured_features = pickle.load(f)
# Load job scam model
with open("job_model.pkl", "rb") as f:
    job_model = pickle.load(f)
with open("job_vectorizer.pkl", "rb") as f:
    job_vectorizer = pickle.load(f)


@app.route("/scan-job", methods=["POST"])
def scan_job():
    data = request.get_json()
    job_text = data.get("text", "")
    
    if not job_text.strip():
        return jsonify({"error": "No job text provided"}), 400

    x_vec = job_vectorizer.transform([job_text])
    prediction = job_model.predict(x_vec)[0]

    label = "Fake" if prediction == 1 else "Real"
    return jsonify({"result": label})
@app.route("/compare", methods=["POST"])
def compare_models():
    data = request.get_json()
    # print("🔍 Incoming JSON:", data) 
    # Get text-based prediction
    text_input = data.get("text", "")
    x_text = vectorizer.transform([text_input])
    text_pred = text_model.predict(x_text)[0]

    # Get structured prediction
    structured_data = data.get("features", {})
    features = data.get("features", {}) 
    missing = [f for f in structured_features if f not in features]

    # Auto-fill missing features with 0:
    for f in missing:
        features[f] = 0
    missing_features = [feat for feat in structured_features if feat not in features]
    if missing_features:
        return jsonify({"error": f"Missing structured features: {missing_features}"}), 400

    structured_df = pd.DataFrame([[structured_data[feat] for feat in structured_features]], columns=structured_features)
    structured_pred = structured_model.predict(structured_df)[0]
    structured_label = "Phishing" if structured_pred == 1 else "Legitimate"
    final_label = "Phishing" if structured_label == "Phishing" or text_pred == "Phishing" else "Legitimate"


    return jsonify({
        "text_model_prediction": text_pred,
        "structured_model_prediction": structured_label,
          "final_label": final_label
    })

@app.route("/compare", methods=["OPTIONS"])
def options():
    return '', 200
@app.route("/predict", methods=["POST"])
def predict_alias():
    return compare_models()
if __name__ == "__main__":
    app.run(port=5000)

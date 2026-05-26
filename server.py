from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import pandas as pd

app = Flask(__name__)
CORS(app, supports_credentials=True)

# Load trained model and feature list
with open("phi_model.pkl", "rb") as f:
    model = pickle.load(f)
with open("phi_features.pkl", "rb") as f:
    features = pickle.load(f)

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()

    try:
        input_data = [float(data.get(col, 0)) for col in features]
        df = pd.DataFrame([input_data], columns=features)
        pred = model.predict(df)[0]
        label = "Phishing" if pred == 1 else "Legitimate"
        return jsonify({"prediction": label})
    except Exception as e:
        return jsonify({"error": str(e)})

@app.route("/predict", methods=["OPTIONS"])
def options():
    return '', 200

if __name__ == "__main__":
    app.run(port=5000)

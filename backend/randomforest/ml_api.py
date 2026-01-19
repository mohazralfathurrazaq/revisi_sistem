from flask import Flask, request, jsonify
import pandas as pd
import joblib

app = Flask(__name__)
model = joblib.load("model_random_forest.pkl")

@app.route("/predict", methods=["POST"])
def predict():
    payload = request.json["data"]
    df = pd.DataFrame(payload)

    features = df[["hadir", "izin", "alfa"]]

    # Jika semua fitur = 0, set prediksi "Rendah"
    df["prediksi"] = [
        "Rendah" if (row["hadir"] == 0 and row["izin"] == 0 and row["alfa"] == 0)
        else model.predict([[row["hadir"], row["izin"], row["alfa"]]])[0]
        for _, row in features.iterrows()
    ]

    return jsonify(df.to_dict(orient="records"))

if __name__ == "__main__":
    app.run(port=5000)



# @app.route("/predict", methods=["POST"])
# def predict():
#     payload = request.json["data"]
#     df = pd.DataFrame(payload)

#     features = df[["hadir", "izin", "alfa"]]
#     df["prediksi"] = model.predict(features)

#     return jsonify(df.to_dict(orient="records"))

# if __name__ == "__main__":
#     app.run(port=5000)
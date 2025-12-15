import pandas as pd
import numpy as np
import sys
import json
from sklearn.ensemble import RandomForestClassifier
import joblib
import os

def load_model():
    """Load the trained model from file"""
    model_path = "model_randomforest_new.pkl"
    if not os.path.exists(model_path):
        # If the model doesn't exist, train it first
        train_and_save_model()
    return joblib.load(model_path)

def train_and_save_model():
    """Train the model if it doesn't exist"""
    # Read the original dataset
    df = pd.read_excel("dataset_absensi.xlsx")
    
    # Calculate discipline score without 'sakit' column
    bobot_izin = 0.5
    bobot_alfa = 1

    if 'Persentase disiplin' in df.columns and 'Label' in df.columns:
        # Use existing columns
        df["PersentaseDisiplinBobot"] = df["Persentase disiplin"]
        df["LabelBobot"] = df["Label"]
    else:
        # Calculate as before if columns don't exist
        df["SkorDisiplin"] = (
            df["hadir"]*1 - df["izin"]*bobot_izin - df["alfa"]*bobot_alfa
        )
        total_hari = df["hadir"] + df["izin"] + df["alfa"]
        df["PersentaseDisiplinBobot"] = (df["SkorDisiplin"] / total_hari) * 100

        def kategori(persen):
            if persen >= 80:
                return "Tinggi"
            elif persen >= 60:
                return "Sedang"
            else:
                return "Rendah"

        df["LabelBobot"] = df["PersentaseDisiplinBobot"].apply(kategori)

    # Prepare features & labels (without 'sakit')
    if 'sakit' in df.columns:
        X = df[["hadir","izin","alfa"]]
    else:
        X = df[["hadir","izin","alfa"]]
    y = df["LabelBobot"]

    # Train Random Forest
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=5,
        min_samples_leaf=5,
        random_state=42
    )
    model.fit(X, y)
    
    # Save the model
    joblib.dump(model, "model_randomforest_new.pkl")

def predict_discipline(attendance_data):
    """Predict discipline for new attendance data"""
    # Load the trained model
    model = load_model()
    
    # Convert the input data to DataFrame
    df = pd.DataFrame(attendance_data)
    
    # Make predictions for each student
    predictions = []
    
    for index, row in df.iterrows():
        # Prepare the features for prediction
        student_data = pd.DataFrame({
            "hadir": [row["hadir"]],
            "izin": [row["izin"]],
            "alfa": [row["alfa"]]
        })
        
        # Make prediction
        prediction = model.predict(student_data[["hadir", "izin", "alfa"]])[0]
        
        # Calculate discipline percentage
        total_days = row["hadir"] + row["izin"] + row["alfa"]
        if total_days > 0:
            skor_disiplin = (row["hadir"]*1 - row["izin"]*0.5 - row["alfa"]*1)
            persentase_disiplin = (skor_disiplin / total_days) * 100
        else:
            persentase_disiplin = 0
            
        # Add the prediction result
        result = {
            "nisn": row["nisn"],
            "nama": row["nama"],
            "kelas": row["kelas"],
            "hadir": row["hadir"],
            "izin": row["izin"],
            "alfa": row["alfa"],
            "prediksi": prediction,
            "persentase_disiplin": round(persentase_disiplin, 2)
        }
        predictions.append(result)
    
    return predictions

if __name__ == "__main__":
    # Get JSON data from command line argument
    if len(sys.argv) > 1:
        json_data = sys.argv[1]
        attendance_data = json.loads(json_data)
        
        # Make predictions
        results = predict_discipline(attendance_data)
        
        # Output the results as JSON
        print(json.dumps(results))
    else:
        print(json.dumps({"error": "No input data provided"}))
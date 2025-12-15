import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
import seaborn as sns
import matplotlib.pyplot as plt
import os
import joblib

# =========================
# 1. Membaca dataset
# =========================
print("=== 1. Membaca dataset ===")
df = pd.read_excel("dataset_absensi.xlsx")
print("Nama kolom:", list(df.columns))

# =========================
# 2. Hitung skor disiplin (tanpa kolom sakit) - Gunakan kolom yang ada di dataset
# =========================
print("=== 2. Membuat skor disiplin dengan bobot (tanpa sakit) ===")
bobot_izin = 0.5
bobot_alfa = 1

# Dataset mungkin sudah memiliki kolom 'Persentase disiplin' dan 'Label'
# Jika ya, kita gunakan itu; jika tidak, kita hitung seperti sebelumnya
if 'Persentase disiplin' in df.columns and 'Label' in df.columns:
    # Gunakan kolom yang sudah ada
    df["PersentaseDisiplinBobot"] = df["Persentase disiplin"]
    df["LabelBobot"] = df["Label"]
    print("Menggunakan kolom 'Persentase disiplin' dan 'Label' yang sudah ada")
else:
    # Hitung seperti sebelumnya jika kolom tidak ada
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

print("Jumlah data awal:")
print(df["LabelBobot"].value_counts())

# =========================
# 3. Fungsi tambah variasi otomatis (tanpa sakit)
# =========================
def tambah_variansi(df_label, n_tambah=100):
    new_rows = []
    for _ in range(n_tambah):
        row = df_label.sample(1).iloc[0].copy()
        # tambahkan noise ±1–2 pada data kehadiran
        row["hadir"] = max(0, row["hadir"] + np.random.randint(-2,3))
        row["izin"] = max(0, row["izin"] + np.random.randint(-2,3))
        row["alfa"] = max(0, row["alfa"] + np.random.randint(-2,3))

        # hitung ulang jumlah hari total
        total_hari = row["hadir"] + row["izin"] + row["alfa"]

        # hitung ulang skor & persentase (tanpa sakit)
        row["SkorDisiplin"] = (
            row["hadir"]*1 - row["izin"]*bobot_izin - row["alfa"]*bobot_alfa
        )
        row["PersentaseDisiplinBobot"] = (row["SkorDisiplin"] / total_hari) * 100 if total_hari > 0 else 0

        # kategorikan berdasarkan persentase
        if row["PersentaseDisiplinBobot"] >= 80:
            row["LabelBobot"] = "Tinggi"
        elif row["PersentaseDisiplinBobot"] >= 60:
            row["LabelBobot"] = "Sedang"
        else:
            row["LabelBobot"] = "Rendah"

        new_rows.append(row)
    return pd.DataFrame(new_rows)

# =========================
# 4. Tambahkan data minoritas
# =========================
rendah_df = df[df["LabelBobot"] == "Rendah"]

# Tambahkan hanya jika kategori "Sedang" ada dalam data
df_rendah_tambah = tambah_variansi(rendah_df, n_tambah=400) if len(rendah_df) > 0 else pd.DataFrame()

# Periksa apakah kategori "Sedang" ada sebelum menambahkan variasi
sedang_df = df[df["LabelBobot"] == "Sedang"]
df_sedang_tambah = tambah_variansi(sedang_df, n_tambah=400) if len(sedang_df) > 0 else pd.DataFrame()

# Gabungkan data tambahan hanya jika tidak kosong
if not df_rendah_tambah.empty:
    df = pd.concat([df, df_rendah_tambah], ignore_index=True)
if not df_sedang_tambah.empty:
    df = pd.concat([df, df_sedang_tambah], ignore_index=True)

print("Jumlah data setelah penambahan minoritas:")
print(df["LabelBobot"].value_counts())

# =========================
# 5. Siapkan fitur & label (tanpa sakit)
# =========================
if 'sakit' in df.columns:
    X = df[["hadir","izin","alfa"]]
else:
    X = df[["hadir","izin","alfa"]]
y = df["LabelBobot"]

# =========================
# 6. Split train/test (80% training, 20% testing)
# =========================
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# =========================
# 7. Latih Random Forest
# =========================
print("=== 4. Melatih Random Forest ===")
model = RandomForestClassifier(
    n_estimators=100,
    max_depth=5,
    min_samples_leaf=5,
    random_state=42
)
model.fit(X_train, y_train)
print("Model berhasil dilatih")

# =========================
# 8. Cross-validation
# =========================
cv_scores = cross_val_score(model, X, y, cv=5)
print(f"Akurasi rata-rata 5-fold CV: {cv_scores.mean():.4f}")

# =========================
# 9. Evaluasi Model
# =========================
y_pred = model.predict(X_test)
print("Akurasi test set:", accuracy_score(y_test, y_pred))

# Classification Report → heatmap
report = classification_report(y_test, y_pred, output_dict=True)
report_df = pd.DataFrame(report).iloc[:-1, :3].T  # precision, recall, f1-score
plt.figure(figsize=(6,4))
sns.heatmap(report_df, annot=True, cmap='Blues', fmt=".2f")
plt.title("Classification Report")
plt.tight_layout()
plt.savefig("classification_report.png", dpi=300)
if os.getenv("SHOW_PLOTS", "0") == "1":
    plt.show()
print("Saved: classification_report.png")

# Confusion Matrix → heatmap
cm = confusion_matrix(y_test, y_pred, labels=["Rendah","Sedang","Tinggi"])
plt.figure(figsize=(6,4))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues',
            xticklabels=["Rendah","Sedang","Tinggi"],
            yticklabels=["Rendah","Sedang","Tinggi"])
plt.xlabel("Prediksi")
plt.ylabel("Asli")
plt.title("Confusion Matrix")
plt.tight_layout()
plt.savefig("confusion_matrix.png", dpi=300)
if os.getenv("SHOW_PLOTS", "0") == "1":
    plt.show()
print("Saved: confusion_matrix.png")

# =========================
# 10. Simpan Model
# =========================
joblib.dump(model, "model_randomforest_new.pkl")
print("=== 6. Model berhasil disimpan ke model_randomforest_new.pkl ===")

# =========================
# 11. Uji model dengan data dummy 1 siswa (tanpa sakit)
# =========================
print("=== 7. Uji model dengan data dummy 1 siswa (tanpa sakit) ===")
data_dummy = pd.DataFrame({
    "hadir": [5],
    "izin": [1],
    "alfa": [1],
})

# Load model
model_loaded = joblib.load("model_randomforest_new.pkl")
X_dummy = data_dummy[["hadir","izin","alfa"]]
data_dummy["PrediksiModel"] = model_loaded.predict(X_dummy)

print(data_dummy)

# ======================================
# Tambahan: evaluasi eksplisit pada test set
# Tampilkan classification report dan confusion matrix ke console
# serta simpan file CSV dengan prediksi untuk inspeksi manual
# ======================================
print("\n=== Evaluasi pada test set (X_test, y_test) ===")
try:
    # model_loaded tersedia dari pemuatan sebelumnya
    y_test_pred = model_loaded.predict(X_test)
    print("Akurasi (test set):", accuracy_score(y_test, y_test_pred))
    # Print textual classification report
    print("\nClassification Report (test set):\n")
    print(classification_report(y_test, y_test_pred))

    # Confusion matrix (printed)
    cm_test = confusion_matrix(y_test, y_test_pred, labels=["Rendah","Sedang","Tinggi"])
    print("Confusion Matrix (test set):")
    print(cm_test)

    # Simpan prediksi test set ke CSV
    pred_df = X_test.copy().reset_index(drop=True)
    pred_df["Actual"] = y_test.reset_index(drop=True)
    pred_df["Predicted"] = y_test_pred
    pred_csv = "test_set_predictions.csv"
    pred_df.to_csv(pred_csv, index=False)
    print(f"Saved: {pred_csv}")
except Exception as e:
    print("Gagal melakukan evaluasi pada test set:", e)
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
import seaborn as sns
import matplotlib.pyplot as plt
import joblib

# =========================
# 1. LOAD DATASET
# =========================
print("=== 1. Membaca dataset ===")
df = pd.read_excel("dataset_absensi_final.xlsx")

print("Kolom awal:", list(df.columns))

# =========================
# 2. NORMALISASI NAMA KOLOM
# =========================
df.columns = [c.strip().lower() for c in df.columns]

WAJIB_KOLOM = {"hadir", "izin", "alfa", "label"}
if not WAJIB_KOLOM.issubset(df.columns):
    raise Exception(f"Kolom wajib tidak lengkap: {WAJIB_KOLOM}")

print("Kolom setelah normalisasi:", list(df.columns))

# =========================
# 3. DISTRIBUSI DATA AWAL
# =========================
print("\nDistribusi data awal:")
print(df["label"].value_counts())

# =========================
# 4. DATA AUGMENTATION
# =========================
def tambah_variansi(df_label, n_tambah=200):
    new_rows = []

    for _ in range(n_tambah):
        row = df_label.sample(1).iloc[0].copy()

        row["hadir"] = max(0, row["hadir"] + np.random.randint(-2, 3))
        row["izin"]  = max(0, row["izin"]  + np.random.randint(-1, 2))
        row["alfa"]  = max(0, row["alfa"]  + np.random.randint(-1, 2))

        new_rows.append(row)

    return pd.DataFrame(new_rows)

# =========================
# 5. TAMBAH DATA MINORITAS
# =========================
df_rendah = df[df["label"] == "Rendah"]
df_sedang = df[df["label"] == "Sedang"]

df_aug = [df]

if len(df_rendah) > 0:
    df_aug.append(tambah_variansi(df_rendah, 300))

if len(df_sedang) > 0:
    df_aug.append(tambah_variansi(df_sedang, 300))

df = pd.concat(df_aug, ignore_index=True)

print("\nDistribusi data setelah augmentasi:")
print(df["label"].value_counts())

# =========================
# 6. FITUR & LABEL
# =========================
X = df[["hadir", "izin", "alfa"]]
y = df["label"]

# =========================
# 7. SPLIT DATA
# =========================
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# =========================
# 8. TRAIN RANDOM FOREST
# =========================
print("\n=== Melatih Random Forest ===")

model = RandomForestClassifier(
    n_estimators=100,
    max_depth=5,
    min_samples_leaf=5,
    random_state=42
)

model.fit(X_train, y_train)
print("Model berhasil dilatih")

# =========================
# 9. CROSS VALIDATION
# =========================
cv_scores = cross_val_score(model, X, y, cv=5)
print(f"Akurasi rata-rata 5-Fold CV: {cv_scores.mean():.4f}")

# =========================
# 10. EVALUASI MODEL
# =========================
y_pred = model.predict(X_test)

print("\nAkurasi test set:", accuracy_score(y_test, y_pred))

print("\nClassification Report:\n")
print(classification_report(y_test, y_pred))

print("Confusion Matrix:")
print(confusion_matrix(y_test, y_pred, labels=["Rendah", "Sedang", "Tinggi"]))

# =========================
# 11. CLASSIFICATION REPORT → PNG
# =========================
report = classification_report(y_test, y_pred, output_dict=True)
report_df = pd.DataFrame(report).iloc[:-1, :3].T

plt.figure(figsize=(6, 4))
sns.heatmap(report_df, annot=True, fmt=".2f", cmap="Blues")
plt.title("Classification Report")
plt.tight_layout()
plt.savefig("classification_report.png", dpi=300)
plt.close()

# =========================
# 12. CONFUSION MATRIX → PNG
# =========================
cm = confusion_matrix(y_test, y_pred, labels=["Rendah", "Sedang", "Tinggi"])

plt.figure(figsize=(6, 4))
sns.heatmap(
    cm,
    annot=True,
    fmt="d",
    cmap="Blues",
    xticklabels=["Rendah", "Sedang", "Tinggi"],
    yticklabels=["Rendah", "Sedang", "Tinggi"]
)
plt.xlabel("Prediksi")
plt.ylabel("Aktual")
plt.title("Confusion Matrix")
plt.tight_layout()
plt.savefig("confusion_matrix.png", dpi=300)
plt.close()

# =========================
# 13. SIMPAN MODEL
# =========================
joblib.dump(model, "model_random_forest.pkl")

print("\nModel disimpan sebagai model_random_forest.pkl")
print("File PNG berhasil dibuat")
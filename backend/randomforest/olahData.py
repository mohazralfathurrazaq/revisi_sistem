import pandas as pd

# =========================
# 1. BACA EXCEL TANPA HEADER
# =========================
df_raw = pd.read_excel("Data Absensi Siswa Kelas 9A.xlsx", header=None)

# =========================
# 2. CARI BARIS HEADER PERTAMA
# =========================
header_row = None
for i in range(len(df_raw)):
    if df_raw.iloc[i].astype(str).str.contains("Nama", case=False).any():
        header_row = i
        break

if header_row is None:
    raise Exception("Header utama tidak ditemukan")

# =========================
# 3. GABUNG 2 BARIS HEADER
# =========================
header1 = df_raw.iloc[header_row].fillna("")
header2 = df_raw.iloc[header_row + 1].fillna("")

columns = []
for h1, h2 in zip(header1, header2):
    if h2 != "":
        columns.append(str(h2).strip())
    else:
        columns.append(str(h1).strip())

# =========================
# 4. DATA UTAMA
# =========================
df = df_raw.iloc[header_row + 2:].copy()
df.columns = columns

# =========================
# 5. BERSIHKAN KOLOM
# =========================
df = df.loc[:, ~df.columns.str.contains("unnamed", case=False)]
df = df.loc[:, df.columns != ""]

print("Kolom valid:")
print(df.columns.tolist())

# =========================
# 6. RENAME KOLOM UTAMA
# =========================
df = df.rename(columns={
    "Nama Siswa": "nama",
    "Bulan": "bulan",
    "Tahun": "tahun"
})

df = df.dropna(subset=["nama"]).reset_index(drop=True)

# =========================
# 7. PASTIKAN KOLOM H I A ADA
# =========================
for col in ["H", "I", "A"]:
    if col not in df.columns:
        df[col] = 0

df["hadir"] = pd.to_numeric(df["H"], errors="coerce").fillna(0)
df["izin"]  = pd.to_numeric(df["I"], errors="coerce").fillna(0)
df["alfa"]  = pd.to_numeric(df["A"], errors="coerce").fillna(0)

# =========================
# 8. LOG VALIDASI (PENTING)
# =========================
print("\n=== CEK NILAI ABSENSI ===")
print(df[["hadir", "izin", "alfa"]].head(10))

# =========================
# 9. HITUNG PERSENTASE
# =========================
df["total_hari"] = df["hadir"] + df["izin"] + df["alfa"]

df["persentase"] = (
    df["hadir"] / df["total_hari"] * 100
).fillna(0).round(2)

# =========================
# 10. LABEL
# =========================
def label_disiplin(p):
    if p >= 80:
        return "Tinggi"
    elif p >= 60:
        return "Sedang"
    else:
        return "Rendah"

df["label"] = df["persentase"].apply(label_disiplin)

# =========================
# 11. DATASET FINAL
# =========================
df_final = df[[
    "nama",
    "bulan",
    "tahun",
    "hadir",
    "izin",
    "alfa",
    "persentase",
    "label"
]]

df_final.to_excel("dataset_absensi_final.xlsx", index=False)

print("\n=== DATASET BERHASIL DIBUAT ===")
print(df_final.head())

print("\nDistribusi label:")
print(df_final["label"].value_counts())
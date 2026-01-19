const { getAllSiswaFromDB } = require("../models/siswaModel");

const getAllSiswa = (req, res) => {
  getAllSiswaFromDB((err, results) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
};

// backend/controllers/siswaController.js
const db = require("../config/configDB");

exports.getAllSiswa = (req, res) => {
  db.query("SELECT * FROM siswa", (err, rows) => {
    if (err) return res.status(500).json({ error: "DB error" });
    res.json(rows);
  });
};

exports.getSiswaById = (req, res) => {
  db.query(
    "SELECT * FROM siswa WHERE nisn = ?",
    [req.params.nisn],
    (err, rows) => {
      if (rows.length === 0)
        return res.status(404).json({ error: "Siswa tidak ditemukan" });
      res.json(rows[0]);
    }
  );
};

exports.createSiswa = (req, res) => {
  const { nisn, nama, jenis_kelamin, kelas, password } = req.body;
  if (!nisn || !nama)
    return res.status(400).json({ error: "Data wajib diisi" });

  db.query(
    "INSERT INTO siswa (nisn, nama, jenis_kelamin, kelas, password) VALUES (?, ?, ?, ?, ?)",
    [nisn, nama, jenis_kelamin, kelas, password],
    (err) => {
      if (err) return res.status(500).json({ error: "Gagal menambah siswa" });
      res.json({ status: "success", message: "Siswa ditambahkan" });
    }
  );
};

exports.updateSiswa = (req, res) => {
  const { nama, jenis_kelamin, kelas } = req.body;
  db.query(
    "UPDATE siswa SET nama=?, jenis_kelamin=?, kelas=? WHERE nisn=?",
    [nama, jenis_kelamin, kelas, req.params.nisn],
    (err) => {
      if (err) return res.status(500).json({ error: "Gagal update data" });
      res.json({ status: "success", message: "Data siswa diperbarui" });
    }
  );
};

exports.deleteSiswa = (req, res) => {
  db.query("DELETE FROM siswa WHERE nisn=?", [req.params.nisn], (err) => {
    if (err) return res.status(500).json({ error: "Gagal hapus" });
    res.json({ status: "success", message: "Siswa dihapus" });
  });
};


const attendanceModel = require("../models/attendanceModel");
const hadir = require("../models/kehadiranModel");
const db = require("../config/configDB");

exports.getRekapByKelas = (req, res) => {
  const { kelas } = req.params;

  attendanceModel.getRekapByKelas(kelas, (err, results) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ kelas, rekap: results });
  });
};

exports.getRiwayatByNISN = (req, res) => {
  const { nisn } = req.params;

  attendanceModel.getRiwayatByNISN(nisn, (err, results) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ nisn, riwayat: results });
  });
};

exports.getAllAttendance = (req, res) => {
  const query = "SELECT * FROM kehadiran ORDER BY tanggal DESC";
  db.query(query, (err, rows) => res.json(rows));
};

exports.getAttendanceByNisn = (req, res) => {
  db.query(
    "SELECT * FROM kehadiran WHERE nisn=?",
    [req.params.nisn],
    (err, rows) => {
      if (rows.length === 0)
        return res.status(404).json({ error: "Tidak ada data" });
      res.json(rows);
    }
  );
};

exports.createAttendance = (req, res) => {
  hadir.addAttendance(req.body, (err) => {
    if (err) return res.status(500).json({ error: "Gagal input kehadiran" });
    res.json({ status: "success", message: "Kehadiran tersimpan" });
  });
};

exports.updateAttendance = (req, res) => {
  const { status } = req.body;
  db.query(
    "UPDATE kehadiran SET status=? WHERE id=?",
    [status, req.params.id],
    (err) => {
      res.json({ status: "success", message: "Status diupdate" });
    }
  );
};

exports.deleteAttendance = (req, res) => {
  db.query("DELETE FROM kehadiran WHERE id=?", [req.params.id], (err) => {
    res.json({ status: "success", message: "Data kehadiran dihapus" });
  });
};

const express = require("express");
const router = express.Router();
const db = require("../config/configDB");
const attendanceModel = require("../models/attendanceModel");
const kehadiranModel = require("../models/kehadiranModel");

// Endpoint untuk mengambil data kehadiran berdasarkan rentang tanggal
router.post("/by-date-range", (req, res) => {
  const { startDate, endDate, kelas } = req.body;
  
  if (!startDate || !endDate) {
    return res.status(400).json({ error: "Tanggal mulai dan tanggal akhir harus disertakan" });
  }

  // Query untuk mengambil data kehadiran berdasarkan rentang tanggal
  let query;
  let params = [startDate, endDate];
  
  if (kelas) {
    query = `
      SELECT s.nisn, s.nama, s.kelas, k.tanggal, k.status
      FROM kehadiran k
      JOIN siswa s ON k.nisn = s.nisn
      WHERE k.tanggal BETWEEN ? AND ?
      AND s.kelas = ?
      ORDER BY s.nisn, k.tanggal
    `;
    params = [startDate, endDate, kelas];
  } else {
    query = `
      SELECT s.nisn, s.nama, s.kelas, k.tanggal, k.status
      FROM kehadiran k
      JOIN siswa s ON k.nisn = s.nisn
      WHERE k.tanggal BETWEEN ? AND ?
      ORDER BY s.kelas, s.nisn, k.tanggal
    `;
  }

  // Eksekusi query
  db.query(query, params, (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Gagal mengambil data kehadiran" });
    }

    // Proses data untuk menghitung kehadiran per siswa
    const attendanceStats = {};
    
    results.forEach(row => {
      const nisn = row.nisn;
      if (!attendanceStats[nisn]) {
        attendanceStats[nisn] = {
          nisn: row.nisn,
          nama: row.nama,
          kelas: row.kelas,
          hadir: 0,
          izin: 0,
          alfa: 0,
          sakit: 0
        };
      }
      
      switch (row.status.toLowerCase()) {
        case 'hadir':
          attendanceStats[nisn].hadir += 1;
          break;
        case 'izin':
          attendanceStats[nisn].izin += 1;
          break;
        case 'alfa':
          attendanceStats[nisn].alfa += 1;
          break;
        case 'sakit':
          attendanceStats[nisn].sakit += 1;
          break;
        default:
          break;
      }
    });

    res.json({ 
      success: true, 
      data: Object.values(attendanceStats),
      totalRecords: results.length
    });
  });
});

module.exports = router;
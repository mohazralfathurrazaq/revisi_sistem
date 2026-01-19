// backend/routes/dashboardRoutes.js
const express = require("express");
const router = express.Router();
const dash = require("../controllers/dashboardController");
const siswa = require("../controllers/siswaController");
const qr = require("../controllers/qrController");
const hadir = require("../controllers/attendanceController");
const guru = require("../controllers/guruController");


router.get("/home", dash.getSummary);
router.post("/predict", dash.predictDiscipline);

// ---------------- DATA SISWA (CRUD) ----------------
router.get("/siswa", siswa.getAllSiswa);
router.get("/siswa/:nisn", siswa.getSiswaById);
router.post("/siswa", siswa.createSiswa);
router.put("/siswa/:nisn", siswa.updateSiswa);
router.delete("/siswa/:nisn", siswa.deleteSiswa);

// ---------------- QR CODE (CRUD) ----------------
router.get("/qr", qr.getAllQR);
router.get("/qr/:id", qr.getQRById);
router.post("/qr", qr.createQR);
router.put("/qr/:id", qr.updateQR);
router.delete("/qr/:id", qr.deleteQR);

// ---------------- KEHADIRAN (CRUD) ----------------
router.get("/kehadiran", hadir.getAllAttendance);
router.get("/kehadiran/:nisn", hadir.getAttendanceByNisn);
router.post("/kehadiran", hadir.createAttendance);
router.put("/kehadiran/:id", hadir.updateAttendance);
router.delete("/kehadiran/:id", hadir.deleteAttendance);

// ---------------- DATA GURU ----------------
router.get("/guru", guru.getAllGuru);
router.get("/guru/:nidn", guru.getGuruByNidn);


module.exports = router;

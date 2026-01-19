const { v4: uuidv4 } = require("uuid");
const { insertQRData, getAllQR } = require("../models/qrModel");

exports.generateQR = (req, res) => {
  try {
    const { nidn, nama, kelas, mapel, tanggal, jam_awal, jam_akhir } = req.body;

    if (
      !nidn ||
      !nama ||
      !kelas ||
      !mapel ||
      !tanggal ||
      !jam_awal ||
      !jam_akhir
    ) {
      return res.status(400).json({ error: "Data tidak lengkap" });
    }

    const moment = require("moment-timezone");

    const qr_code_id = uuidv4();

    // Simpan tanggal sesuai WIB
    const tanggalWIB = moment(tanggal).tz("Asia/Jakarta").format("YYYY-MM-DD");

    // Expired = tanggal + jam_akhir (akhir sesi)
    let expiredWIB = moment
      .tz(`${tanggalWIB} ${jam_akhir}`, "YYYY-MM-DD HH:mm:ss", "Asia/Jakarta")
      .format("YYYY-MM-DD HH:mm:ss");

    insertQRData(
      qr_code_id,
      nidn,
      nama,
      kelas,
      mapel,
      tanggalWIB,
      jam_awal,
      jam_akhir,
      expiredWIB,
      (err) => {
        if (err) {
          console.error("DB Error:", err);
          return res.status(500).json({ error: "Gagal simpan ke database" });
        }

        res.status(201).json({
          message: "QR code berhasil dibuat",
          qrData: { qr_code_id },
        });
      }
    );
  } catch (e) {
    console.error("Unexpected Error:", e);
    return res.status(500).json({ error: "Terjadi kesalahan server" });
  }
};

exports.getAllQRData = (req, res) => {
  getAllQR((err, data) => {
    if (err) {
      console.error("DB Error:", err);
      return res
        .status(500)
        .json({ error: "Gagal mengambil data QR dari database" });
    }
    res.json(data);
  });
};

// backend/controllers/qrController.js
const qrModel = require("../models/qrModel");
const moment = require("moment-timezone");

exports.getAllQR = (req, res) => {
  qrModel.getAllQR((err, rows) => {
    if (err) return res.status(500).json({ error: "DB error" });
    res.json(rows);
  });
};

exports.getQRById = (req, res) => {
  qrModel.getQRById(req.params.id, (err, row) => {
    if (!row) return res.status(404).json({ error: "QR tidak ditemukan" });
    res.json(row);
  });
};

exports.createQR = (req, res) => {
  const { nidn, nama, kelas, mapel, jam_awal, jam_akhir } = req.body;
  const qr_id = uuidv4();
  const tanggal = moment().tz("Asia/Jakarta").format("YYYY-MM-DD");

  qrModel.insertQRData(
    qr_id,
    nidn,
    nama,
    kelas,
    mapel,
    tanggal,
    jam_awal,
    jam_akhir,
    jam_akhir,
    (err) => {
      if (err) return res.status(500).json({ error: "Gagal generate QR" });
      res.json({ status: "success", qr_code_id: qr_id });
    }
  );
};

exports.updateQR = (req, res) => {
  // update sesuai kebutuhan (opsional)
  res.json({ message: "update QR (opsional sesuai kebutuhan)" });
};

exports.deleteQR = (req, res) => {
  db.query(
    "DELETE FROM qr_codes WHERE qr_code_id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: "Gagal hapus QR" });
      res.json({ status: "success", message: "QR dihapus" });
    }
  );
};

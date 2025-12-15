const db = require("../config/configDB");

const insertQRData = (
  qr_code_id,
  nidn,
  nama,
  kelas,
  mapel,
  tanggal,
  jam_awal,
  jam_akhir,
  expired,
  callback
) => {
  const query = `
    INSERT INTO qr_codes (
      qr_code_id, nidn, nama, kelas, mapel, tanggal,
      jam_awal, jam_akhir, expired, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
  `;

  // Pastikan expired adalah string DATETIME (YYYY-MM-DD HH:mm:ss)
  let expiredValue = expired;
  if (typeof expired === "number") {
    // Jika expired dalam ms, konversi ke DATETIME
    expiredValue = new Date(expired)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");
  } else if (typeof expired === "string" && expired.length <= 4) {
    // Jika expired hanya tahun, ganti dengan tanggal default kadaluarsa
    expiredValue = "2000-01-01 00:00:00";
  }

  db.query(
    query,
    [
      qr_code_id,
      nidn,
      nama,
      kelas,
      mapel,
      tanggal,
      jam_awal,
      jam_akhir,
      expiredValue,
    ],
    callback
  );
};

const getQRById = (qr_code_id, callback) => {
  const query = "SELECT * FROM qr_codes WHERE qr_code_id = ?";
  db.query(query, [qr_code_id], (err, results) => {
    if (err) return callback(err, null);
    if (results.length === 0) return callback(null, null);
    callback(null, results[0]);
  });
};

const getAllQR = (callback) => {
  const query = "SELECT * FROM qr_codes ORDER BY created_at DESC";
  db.query(query, callback);
};

const getTodayQRSessions = (callback) => {
  const query = "SELECT * FROM qr_codes WHERE tanggal = CURDATE()";
  db.query(query, callback);
};

module.exports = {
  insertQRData,
  getQRById,
  getAllQR,
  getTodayQRSessions,
};

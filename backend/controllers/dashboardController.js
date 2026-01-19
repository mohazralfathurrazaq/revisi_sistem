const axios = require("axios");
const db = require("../config/configDB");

// exports.predictDiscipline = async (req, res) => {
//   try {
//     const [rows] = await db.promise().query(`
//       SELECT
//         s.nisn,
//         s.nama,
//         COALESCE(SUM(k.status = 'H'), 0) AS hadir,
//         COALESCE(SUM(k.status = 'I'), 0) AS izin,
//         COALESCE(SUM(k.status = 'A'), 0) AS alfa
//       FROM siswa s
//       LEFT JOIN kehadiran k
//         ON s.nisn = k.nisn
//         AND k.tanggal >= CURDATE() - INTERVAL 7 DAY
//       GROUP BY s.nisn, s.nama
//     `);

//     const response = await axios.post("http://127.0.0.1:5000/predict", {
//       data: rows,
//     });

//     res.json(response.data);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Prediksi gagal" });
//   }
// };

exports.predictDiscipline = async (req, res) => {
  try {
    const [rows] = await db.promise().query(`
      SELECT 
        s.nisn,
        s.nama,
        COALESCE(SUM(CASE WHEN k.status = 'hadir' THEN 1 ELSE 0 END), 0) AS hadir,
        COALESCE(SUM(CASE WHEN k.status = 'izin' THEN 1 ELSE 0 END), 0) AS izin,
        COALESCE(SUM(CASE WHEN k.status = 'alfa' THEN 1 ELSE 0 END), 0) AS alfa
      FROM siswa s
      LEFT JOIN kehadiran k 
        ON s.nisn = k.nisn
      GROUP BY s.nisn, s.nama
    `);

    // const [rows] = await db.promise().query(`
    //   SELECT 
    //     s.nisn,
    //     s.nama,
    //     COALESCE(SUM(CASE WHEN k.status = 'hadir' THEN 1 ELSE 0 END), 0) AS hadir,
    //     COALESCE(SUM(CASE WHEN k.status = 'izin' THEN 1 ELSE 0 END), 0) AS izin,
    //     COALESCE(SUM(CASE WHEN k.status = 'alfa' THEN 1 ELSE 0 END), 0) AS alfa
    //   FROM siswa s
    //   LEFT JOIN kehadiran k 
    //     ON s.nisn = k.nisn
    //     AND k.tanggal >= CURDATE() - INTERVAL 7 DAY
    //   GROUP BY s.nisn, s.nama
    // `);

    const response = await axios.post("http://127.0.0.1:5000/predict", {
      data: rows,
    });

    res.json(response.data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Prediksi gagal" });
  }
};

exports.getSummary = (req, res) => {
  const query = {
    siswa: "SELECT COUNT(*) AS total_siswa FROM siswa",
    hadir:
      "SELECT COUNT(*) AS total_hadir FROM kehadiran WHERE tanggal = CURDATE()",
    izin: "SELECT COUNT(*) AS total_izin FROM izin WHERE tanggal = CURDATE()",
    qr: "SELECT COUNT(*) AS total_qr FROM qr_codes WHERE tanggal = CURDATE()",
  };

  db.query(query.siswa, (e1, r1) => {
    db.query(query.hadir, (e2, r2) => {
      db.query(query.izin, (e3, r3) => {
        db.query(query.qr, (e4, r4) => {
          return res.json({
            total_siswa: r1[0].total_siswa,
            hadir_hari_ini: r2[0].total_hadir,
            izin_hari_ini: r3[0].total_izin,
            qr_aktif_hari_ini: r4[0].total_qr,
          });
        });
      });
    });
  });
};

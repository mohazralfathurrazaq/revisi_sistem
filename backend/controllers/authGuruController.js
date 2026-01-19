const guruModel = require("../models/guruModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.registerGuru = async (req, res) => {
  const { nidn, username, password, nama } = req.body;

  // Validasi input
  if (!nidn || !username || !password) {
    return res
      .status(400)
      .json({ error: "Semua field (nidn, username, password) wajib diisi" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const guruNama = nama || username;

    await guruModel.registerGuru(nidn, username, hashedPassword, guruNama);

    res.status(201).json({ message: "Guru berhasil register" });
  } catch (err) {
    console.error("Register gagal:", err);
    if (err && err.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ error: "NIDN atau username sudah terdaftar" });
    }
    res.status(500).json({ error: "Register gagal" });
  }
};

// exports.loginGuru = async (req, res) => {
//   const nidn = req.body.nidn;
//   const password = req.body.password;

//   // CEK: data harus ada
//   if (!nidn || !password) {
//     return res.status(400).json({
//       error: "NIDN dan password harus diisi"
//     });
//   }

//   try {
//     // ambil data guru dari database
//     const results = await guruModel.getGuruByNidn(nidn);

//     if (results.length === 0) {
//       return res.status(401).json({
//         error: "Guru tidak ditemukan"
//       });
//     }

//     const guru = results[0];

//     // cek password dari database
//     if (!guru.password) {
//       return res.status(500).json({
//         error: "Password di database kosong"
//       });
//     }

//     // cocokkan password
//     const cocok = await bcrypt.compare(password, guru.password);

//     if (!cocok) {
//       return res.status(401).json({
//         error: "Password salah"
//       });
//     }

//     // login berhasil
//     res.json({
//       message: "Login guru berhasil",
//       nidn: guru.nidn,
//       username: guru.username
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       error: "Server error"
//     });
//   }
// };

exports.loginGuru = async (req, res) => {
  const { nidn, password } = req.body;

  if (!nidn || !password) {
    return res.status(400).json({ error: "NIDN dan password wajib diisi" });
  }

  try {
    const results = await guruModel.getGuruByNidn(nidn.trim());

    if (results.length === 0) {
      return res.status(401).json({ error: "Guru tidak ditemukan" });
    }

    const guru = results[0];
    const cocok = await bcrypt.compare(password, guru.password);

    if (!cocok) {
      return res.status(401).json({ error: "Password salah" });
    }

    // ✅ KIRIM USER SAJA (TANPA TOKEN)
    res.json({
      user: {
        nidn: guru.nidn,
        username: guru.username,
        nama: guru.nama,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

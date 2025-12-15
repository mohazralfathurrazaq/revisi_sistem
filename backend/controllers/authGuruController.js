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

exports.loginGuru = async (req, res) => {
  const { nidn, password } = req.body;

  try {
    const results = await guruModel.getGuruByNidn(nidn);
    if (!results || results.length === 0) {
      return res.status(401).json({ error: "User tidak ditemukan" });
    }

    const guru = results[0];
    const match = await bcrypt.compare(password, guru.password);
    if (!match) return res.status(401).json({ error: "Password salah" });

    const token = jwt.sign(
      { role: "guru", nidn: guru.nidn },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      role: "guru",
      user: {
        nidn: guru.nidn,
        username: guru.username,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

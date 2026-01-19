const guruModel = require("../models/guruModel");

exports.getAllGuru = async (req, res) => {
  try {
    const data = await guruModel.getAllGuru();
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Gagal mengambil data guru",
    });
  }
};

exports.getGuruByNidn = async (req, res) => {
  try {
    const { nidn } = req.params;
    const data = await guruModel.getGuruByNidn(nidn);

    if (data.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Guru tidak ditemukan",
      });
    }

    res.json({
      success: true,
      data: data[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan",
    });
  }
};

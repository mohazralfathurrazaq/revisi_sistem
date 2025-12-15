const moment = require("moment-timezone");
const { v4: uuidv4 } = require("uuid");
const siswaModel = require("../models/siswaModel");
const kehadiranModel = require("../models/kehadiranModel");
const izinModel = require("../models/izinModel");

// Jalankan proses untuk satu kelas, tanggal, mapel
function prosesAutoKehadiran(kelas, tanggal, mapel, callback) {
  siswaModel.getAllByKelas(kelas, (err, siswaList) => {
    if (err) return callback(err);

    kehadiranModel.getAllAttendanceByKelasTanggalMapel(
      kelas,
      tanggal,
      mapel,
      (err2, hadirRows) => {
        if (err2) return callback(err2);

        const hadirNisnSet = new Set(hadirRows.map((r) => r.nisn));
        const belumAbsen = siswaList.filter((s) => !hadirNisnSet.has(s.nisn));

        let processed = 0;
        if (belumAbsen.length === 0) return callback(null, "Semua sudah absen");

        belumAbsen.forEach((siswa) => {
          izinModel.getApprovedIzin(siswa.nisn, tanggal, (err3, izin) => {
            if (err3) return callback(err3);

            const status = izin ? "izin" : "alfa";
            const attendance = {
              id: uuidv4(),
              nisn: siswa.nisn,
              nama: siswa.nama,
              kelas: siswa.kelas,
              mapel,
              minggu_ke: moment(tanggal).isoWeek(),
              tanggal,
              jam_scan: null,
              status,
              qr_code_id: null,
            };
            kehadiranModel.addAutoAttendance(attendance, (err4) => {
              processed++;
              // Jika error, log saja, lanjutkan
              if (err4) console.error("Gagal insert auto kehadiran:", err4);
              if (processed === belumAbsen.length)
                callback(null, "Selesai auto kehadiran");
            });
          });
        });
      }
    );
  });
}

module.exports = { prosesAutoKehadiran };

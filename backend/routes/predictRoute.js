const express = require("express");
const router = express.Router();
const { spawn } = require("child_process");
const path = require("path");
const db = require("../config/configDB");

// Helper: ambil dan group attendance berdasarkan mapel dalam rentang tanggal
async function getGroupedAttendance(startDate, endDate, kelas) {
  let query;
  let params;

  if (kelas) {
    query = `
      SELECT s.nisn, s.nama, s.kelas, k.mapel, DATE(k.tanggal) as tanggal, k.status
      FROM kehadiran k
      JOIN siswa s ON k.nisn = s.nisn
      WHERE DATE(k.tanggal) BETWEEN ? AND ?
      AND LOWER(TRIM(s.kelas)) = LOWER(TRIM(?))
      ORDER BY k.mapel, s.nisn, DATE(k.tanggal)
    `;
    params = [startDate, endDate, kelas];
  } else {
    query = `
      SELECT s.nisn, s.nama, s.kelas, k.mapel, DATE(k.tanggal) as tanggal, k.status
      FROM kehadiran k
      JOIN siswa s ON k.nisn = s.nisn
      WHERE DATE(k.tanggal) BETWEEN ? AND ?
      ORDER BY k.mapel, s.kelas, s.nisn, DATE(k.tanggal)
    `;
    params = [startDate, endDate];
  }

  console.log("[getGroupedAttendance] query:", query.replace(/\s+/g, " "));
  console.log("[getGroupedAttendance] params:", params);

  const rows = await new Promise((resolve, reject) => {
    db.query(query, params, (err, rows) => {
      if (err) {
        console.error("[getGroupedAttendance] db.query error:", err);
        return reject(err);
      }
      console.log(
        "[getGroupedAttendance] RAW rows:",
        JSON.stringify(rows, null, 2)
      );
      console.log(
        "[getGroupedAttendance] rows returned:",
        Array.isArray(rows) ? rows.length : typeof rows
      );
      if (Array.isArray(rows) && rows.length > 0) {
        console.log("[getGroupedAttendance] sample row:", rows[0]);
      }
      resolve(rows);
    });
  });

  if (!rows || rows.length === 0) {
    // Diagnostic logging when there are no rows returned
    console.warn(
      "[getGroupedAttendance] WARNING: no rows returned for given params - running diagnostics"
    );
    try {
      // current database name
      db.query("SELECT DATABASE() as dbName", (err, r) => {
        if (err) return console.error("[diag] SELECT DATABASE() error:", err);
        console.log("[diag] current database:", r && r[0] && r[0].dbName);
      });

      // total rows in kehadiran
      db.query("SELECT COUNT(*) as cnt FROM kehadiran", (err, r) => {
        if (err) return console.error("[diag] COUNT kehadiran error:", err);
        console.log("[diag] total rows in kehadiran:", r && r[0] && r[0].cnt);
      });

      // column type info for tanggal
      const colInfoSql =
        "SELECT COLUMN_NAME, DATA_TYPE, COLUMN_TYPE FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'kehadiran' AND column_name = 'tanggal'";
      db.query(colInfoSql, (err, r) => {
        if (err) return console.error("[diag] column info error:", err);
        console.log("[diag] kehadiran.tanggal column info:", r);
      });

      // sample rows without filter
      db.query(
        "SELECT k.tanggal, k.mapel, k.status, s.nisn, s.nama FROM kehadiran k JOIN siswa s ON k.nisn = s.nisn LIMIT 10",
        (err, r) => {
          if (err) return console.error("[diag] sample rows error:", err);
          console.log("[diag] sample rows (no filter):", r && r.slice(0, 5));
        }
      );

      // test counts for the requested dates (params[0] and params[1])
      const testDates =
        params && params.length >= 2 ? [params[0], params[1]] : [];
      testDates.forEach((d) => {
        db.query(
          "SELECT COUNT(*) as cnt FROM kehadiran WHERE DATE(tanggal) = ?",
          [d],
          (err, r) => {
            if (err)
              return console.error("[diag] test date count error for", d, err);
            console.log(
              "[diag] COUNT where DATE(tanggal)=",
              d,
              ":",
              r && r[0] && r[0].cnt
            );
          }
        );
      });
    } catch (diagErr) {
      console.error("[getGroupedAttendance] diagnostic error:", diagErr);
    }

    return [];
  }

  const mapelInfo = {};
  rows.forEach((row) => {
    const mapel = row.mapel || "Unknown";
    const dateStr =
      row.tanggal instanceof Date
        ? row.tanggal.toISOString().split("T")[0]
        : row.tanggal;

    if (!mapelInfo[mapel])
      mapelInfo[mapel] = { sessions: new Set(), students: {} };
    mapelInfo[mapel].sessions.add(dateStr);

    const nisn = row.nisn;
    if (!mapelInfo[mapel].students[nisn]) {
      mapelInfo[mapel].students[nisn] = {
        nisn,
        nama: row.nama,
        kelas: row.kelas,
        statusByDate: {},
      };
    }
    mapelInfo[mapel].students[nisn].statusByDate[dateStr] = row.status;
  });

  const grouped = Object.keys(mapelInfo).map((mapel) => {
    const sessions = Array.from(mapelInfo[mapel].sessions).sort();
    const sessionCount = sessions.length;
    const students = Object.values(mapelInfo[mapel].students).map((s) => {
      const hadirCount = Object.values(s.statusByDate).filter(
        (st) => st && st.toLowerCase() === "hadir"
      ).length;
      return {
        nisn: s.nisn,
        nama: s.nama,
        kelas: s.kelas,
        sessionCount,
        hadirCount,
        hadirSummary: `${hadirCount}/${sessionCount}`,
        statusByDate: s.statusByDate,
      };
    });
    return { mapel, sessions, sessionCount, students };
  });

  return grouped;
}

// Rute untuk prediksi berdasarkan rentang tanggal
router.post("/predict-by-date", async (req, res) => {
  const { startDate, endDate, kelas } = req.body;

  if (!startDate || !endDate) {
    return res
      .status(400)
      .json({ error: "Tanggal mulai dan tanggal akhir harus disertakan" });
  }

  try {
    // Ambil data kehadiran dari database berdasarkan rentang tanggal
    let query;
    let params = [startDate, endDate];

    // gunakan DATE(k.tanggal) agar komponen waktu tidak mengganggu filter
    if (kelas) {
      query = `
        SELECT s.nisn, s.nama, s.kelas, k.mapel, DATE(k.tanggal) as tanggal, k.status
        FROM kehadiran k
        JOIN siswa s ON k.nisn = s.nisn
        WHERE DATE(k.tanggal) BETWEEN ? AND ?
        AND s.kelas = ?
        ORDER BY k.mapel, s.nisn, DATE(k.tanggal)
      `;
      params = [startDate, endDate, kelas];
    } else {
      query = `
        SELECT s.nisn, s.nama, s.kelas, k.mapel, DATE(k.tanggal) as tanggal, k.status
        FROM kehadiran k
        JOIN siswa s ON k.nisn = s.nisn
        WHERE DATE(k.tanggal) BETWEEN ? AND ?
        ORDER BY k.mapel, s.kelas, s.nisn, DATE(k.tanggal)
      `;
      params = [startDate, endDate];
    }

    console.log("Predict-by-date query:", query);
    console.log("Params:", params);

    const results = await new Promise((resolve, reject) => {
      db.query(query, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });

    // Jika tidak ada baris hasil, kembalikan 404
    if (!results || results.length === 0) {
      return res
        .status(404)
        .json({
          error: "Tidak ada data kehadiran ditemukan untuk rentang tanggal ini",
        });
    }

    // Bangun struktur: grouped per mapel -> sesi unik (tanggal) -> per siswa
    const mapelInfo = {}; // { mapel: { sessions: Set(dates), students: { nisn: {nama, kelas, statusByDate: {date:status}} } } }

    results.forEach((row) => {
      const mapel = row.mapel || "Unknown";
      const dateStr =
        row.tanggal instanceof Date
          ? row.tanggal.toISOString().split("T")[0]
          : row.tanggal;

      if (!mapelInfo[mapel]) {
        mapelInfo[mapel] = { sessions: new Set(), students: {} };
      }
      mapelInfo[mapel].sessions.add(dateStr);

      const nisn = row.nisn;
      if (!mapelInfo[mapel].students[nisn]) {
        mapelInfo[mapel].students[nisn] = {
          nisn: nisn,
          nama: row.nama,
          kelas: row.kelas,
          statusByDate: {},
        };
      }
      mapelInfo[mapel].students[nisn].statusByDate[dateStr] = row.status;
    });

    // Konversi ke struktur yang mudah dikonsumsi frontend
    const groupedByMapel = Object.keys(mapelInfo).map((mapel) => {
      const sessions = Array.from(mapelInfo[mapel].sessions).sort();
      const sessionCount = sessions.length;
      const students = Object.values(mapelInfo[mapel].students).map((s) => {
        const hadirCount = Object.values(s.statusByDate).filter(
          (st) => st && st.toLowerCase() === "hadir"
        ).length;
        return {
          nisn: s.nisn,
          nama: s.nama,
          kelas: s.kelas,
          sessionCount,
          hadirCount,
          hadirSummary: `${hadirCount}/${sessionCount}`,
          statusByDate: s.statusByDate,
        };
      });
      return { mapel, sessions, sessionCount, students };
    });

    const attendanceData = groupedByMapel;

    if (attendanceData.length === 0) {
      return res
        .status(404)
        .json({
          error: "Tidak ada data kehadiran ditemukan untuk rentang tanggal ini",
        });
    }

    // Kirim data ke model prediksi Python
    const inputData = JSON.stringify(attendanceData);

    // Pastikan path absolut agar tidak error
    const pythonScriptPath = path.join(
      __dirname,
      "../randomforest/predict_with_data.py"
    );

    const py = spawn("python", [pythonScriptPath, inputData]);

    let result = "";
    let errorOutput = "";

    py.stdout.on("data", (data) => {
      result += data.toString();
    });

    py.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    py.on("close", (code) => {
      if (code === 0) {
        try {
          const parsedResult = JSON.parse(result);
          res.json({
            success: true,
            prediction: parsedResult,
            attendanceData: attendanceData,
            dateRange: { startDate, endDate, kelas },
          });
        } catch (e) {
          res.status(500).json({
            error: "Gagal memproses hasil prediksi",
            details: e.message,
          });
        }
      } else {
        console.error("Python error:", errorOutput);
        res.status(500).json({
          error: "Python script error",
          details: errorOutput,
        });
      }
    });
  } catch (error) {
    console.error("Error fetching attendance data:", error);
    res
      .status(500)
      .json({
        error: "Gagal mengambil data kehadiran",
        details: error.message,
      });
  }
});

// Route: hanya ambil data kehadiran (tanpa menjalankan Python)
router.post("/filter-by-date", async (req, res) => {
  const { startDate, endDate, kelas } = req.body;
  if (!startDate || !endDate)
    return res
      .status(400)
      .json({ error: "Tanggal mulai dan akhir wajib diisi" });
  try {
    const attendanceData = await getGroupedAttendance(
      startDate,
      endDate,
      kelas
    );
    if (!attendanceData || attendanceData.length === 0) {
      return res
        .status(404)
        .json({
          error: "Tidak ada data kehadiran ditemukan untuk rentang tanggal ini",
        });
    }
    res.json({
      success: true,
      attendanceData,
      dateRange: { startDate, endDate, kelas },
    });
  } catch (err) {
    console.error("Error filter-by-date:", err);
    res
      .status(500)
      .json({ error: "Gagal mengambil data kehadiran", details: err.message });
  }
});

// Route: ekspor attendanceData ke CSV (download/share)
router.post("/export-attendance-csv", async (req, res) => {
  const { startDate, endDate, kelas } = req.body;
  if (!startDate || !endDate)
    return res
      .status(400)
      .json({ error: "Tanggal mulai dan akhir wajib diisi" });
  try {
    const attendanceData = await getGroupedAttendance(
      startDate,
      endDate,
      kelas
    );
    if (!attendanceData || attendanceData.length === 0) {
      return res
        .status(404)
        .json({ error: "Tidak ada data kehadiran untuk rentang tanggal ini" });
    }

    // build CSV
    let csvParts = [];
    attendanceData.forEach((group) => {
      csvParts.push(`Mapel: ${group.mapel}`);
      const header = ["NISN", "Nama", "Kelas", ...group.sessions, "Ringkasan"];
      csvParts.push(header.join(","));
      group.students.forEach((s) => {
        const row = [s.nisn, `"${s.nama.replace(/"/g, '""')}"`, s.kelas];
        group.sessions.forEach((d) => {
          const v =
            s.statusByDate && s.statusByDate[d] ? s.statusByDate[d] : "";
          row.push(v);
        });
        row.push(s.hadirSummary);
        csvParts.push(row.join(","));
      });
      csvParts.push("");
    });

    const csv = csvParts.join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="attendance_${startDate}_to_${endDate}.csv"`
    );
    res.send(csv);
  } catch (err) {
    console.error("Error export CSV:", err);
    res.status(500).json({ error: "Gagal membuat CSV", details: err.message });
  }
});

module.exports = router;

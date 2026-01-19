import { useEffect, useState } from "react";
import { getDashboardSummary, predictDiscipline } from "../api/dashboardApi";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [prediksi, setPrediksi] = useState([]);
  const [loadingPrediksi, setLoadingPrediksi] = useState(false);

  useEffect(() => {
    getDashboardSummary().then(setData);
  }, []);

  const handlePredict = async () => {
    setLoadingPrediksi(true);
    const result = await predictDiscipline();
    setPrediksi(result);
    setLoadingPrediksi(false);
  };

  // ========================
  // WARNA BADGE
  // ========================
  function getBadgeColor(label) {
    switch (label) {
      case "Tinggi":
        return "bg-emerald-500/20 text-emerald-400";
      case "Sedang":
        return "bg-yellow-500/20 text-yellow-400";
      case "Rendah":
        return "bg-red-500/20 text-red-400";
      default:
        return "bg-slate-500/20 text-slate-400";
    }
  }

  // ========================
  // EXPORT EXCEL
  // ========================
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(prediksi);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Prediksi");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });

    saveAs(file, "hasil_prediksi_kedisiplinan.xlsx");
  };

  if (!data) return <p>Loading...</p>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>

      {/* KPI */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <KPI title="Total Siswa" value={data.total_siswa} />
        <KPI title="Hadir Hari Ini" value={data.hadir_hari_ini} />
        <KPI title="Izin Hari Ini" value={data.izin_hari_ini} />
        <KPI title="QR Aktif" value={data.qr_aktif_hari_ini} />
      </div>

      {/* TOMBOL */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={handlePredict}
          className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white"
        >
          {loadingPrediksi ? "Memproses..." : "Prediksi Kedisiplinan"}
        </button>

        {prediksi.length > 0 && (
          <button
            onClick={exportToExcel}
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white"
          >
            Export Excel
          </button>
        )}
      </div>

      {/* TABEL HASIL */}
      {prediksi.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-800 text-slate-300">
                <th className="p-2">Nama</th>
                <th className="p-2">Hadir</th>
                <th className="p-2">Izin</th>
                <th className="p-2">Alfa</th>
                <th className="p-2">Prediksi</th>
              </tr>
            </thead>
            <tbody>
              {prediksi.map((row, i) => (
                <tr key={i} className="border-b border-slate-700">
                  <td className="p-2">{row.nama}</td>
                  <td className="p-2">{row.hadir}</td>
                  <td className="p-2">{row.izin}</td>
                  <td className="p-2">{row.alfa}</td>
                  <td className="p-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getBadgeColor(
                        row.prediksi
                      )}`}
                    >
                      {row.prediksi}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function KPI({ title, value }) {
  return (
    <div className="rounded-xl bg-slate-900 p-6 shadow">
      <p className="text-slate-400">{title}</p>
      <p className="text-3xl font-bold text-emerald-400">{value}</p>
    </div>
  );
}

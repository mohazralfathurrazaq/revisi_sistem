import { useEffect, useState } from "react";
import { getAllKehadiran } from "../api/dashboardApi";

export default function Kehadiran() {
  const [data, setData] = useState([]);

  useEffect(() => {
    getAllKehadiran().then((res) => {
      setData(res);
    });
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Data Kehadiran</h2>

      <table className="w-full bg-slate-900 rounded-lg">
        <thead>
          <tr className="text-slate-400 text-left">
            <th className="p-3">Nama</th>
            <th>Kelas</th>
            <th>Mapel</th>
            <th>Tanggal</th>
            <th>Jam</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {data.map((k, i) => (
            <tr key={i} className="border-t border-slate-800">
              <td className="p-3">{k.nama}</td>
              <td>{k.kelas}</td>
              <td>{k.mapel}</td>
              <td>{k.tanggal}</td>
              <td>{k.jam_scan}</td>
              <td
                className={`font-semibold ${
                  k.status === "hadir" ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {k.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

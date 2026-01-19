import { useEffect, useState } from "react";
import { getAllSiswa } from "../api/dashboardApi";

export default function Siswa() {
  const [siswa, setSiswa] = useState([]);

  useEffect(() => {
    getAllSiswa().then(setSiswa);
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Data Siswa</h2>

      <table className="w-full bg-slate-900 rounded-lg">
        <thead>
          <tr className="text-left text-slate-400">
            <th className="p-3">NISN</th>
            <th>Nama</th>
            <th>Kelas</th>
          </tr>
        </thead>
        <tbody>
          {siswa.map((s) => (
            <tr key={s.nisn} className="border-t border-slate-800">
              <td className="p-3">{s.nisn}</td>
              <td>{s.nama}</td>
              <td>{s.kelas}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

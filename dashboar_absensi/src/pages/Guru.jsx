import { useEffect, useState } from "react";
import { getAllGuru } from "../api/dashboardApi";

export default function Guru() {
  const [guru, setGuru] = useState([]);

  useEffect(() => {
    getAllGuru().then((res) => setGuru(res.data));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Data Guru</h2>

      <table className="w-full bg-slate-900 rounded-lg">
        <thead>
          <tr className="text-slate-400 text-left">
            <th className="p-3">NIDN</th>
            <th>Nama</th>
            <th>Username</th>
          </tr>
        </thead>
        <tbody>
          {guru.map((g) => (
            <tr key={g.nidn} className="border-t border-slate-800">
              <td className="p-3">{g.nidn}</td>
              <td>{g.nama}</td>
              <td>{g.username}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

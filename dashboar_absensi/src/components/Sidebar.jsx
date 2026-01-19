import { NavLink } from "react-router-dom";

const menu = [
  { name: "Dashboard", path: "/" },
  { name: "Siswa", path: "/siswa" },
  { name: "Guru", path: "/guru" },
  { name: "Kehadiran", path: "/kehadiran" },
  // { name: "QR Code", path: "/qr" },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-slate-900 p-6">
      <h1 className="text-xl font-bold text-emerald-400 mb-8">
        Madrasah Al-ma'arij
      </h1>

      <nav className="space-y-2">
        {menu.map((m) => (
          <NavLink
            key={m.path}
            to={m.path}
            className={({ isActive }) =>
              `block rounded-lg px-4 py-2 transition-all ${
                isActive
                  ? "bg-emerald-500 text-black font-semibold"
                  : "text-slate-300 hover:bg-slate-800"
              }`
            }
          >
            {m.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

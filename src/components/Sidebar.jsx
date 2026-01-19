import { NavLink, useNavigate } from 'react-router-dom'

export default function Sidebar() {
  const navigate = useNavigate()

  const menuClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition
     ${isActive
       ? 'bg-emerald-600 text-white shadow-lg'
       : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold text-emerald-400">
          Madrasah AI
        </h1>
        <p className="text-xs text-slate-400">
          Attendance Dashboard
        </p>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4 space-y-2">
        <NavLink to="/" className={menuClass}>📊 Dashboard</NavLink>
        <NavLink to="/absensi" className={menuClass}>🕒 Absensi</NavLink>
        <NavLink to="/siswa" className={menuClass}>🎓 Siswa</NavLink>
        <NavLink to="/guru" className={menuClass}>👨‍🏫 Guru</NavLink>
      </nav>

      {/* Auth */}
      <div className="p-4 border-t border-slate-800 space-y-2">
        <button
          onClick={() => navigate('/login')}
          className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700"
        >
          🔐 Login
        </button>
        <button
          onClick={() => alert('Logout logic here')}
          className="w-full py-2 rounded-lg bg-red-600 hover:bg-red-700"
        >
          🚪 Logout
        </button>
      </div>
    </aside>
  )
}

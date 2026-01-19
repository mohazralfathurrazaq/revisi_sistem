import { Routes, Route } from 'react-router-dom'

import Dashboard from './pages/Dashboard'
import Absensi from './pages/Absensi'
import Siswa from './pages/Siswa'
import Guru from './pages/Guru'
import Login from './pages/Login'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/absensi" element={<Absensi />} />
      <Route path="/siswa" element={<Siswa />} />
      <Route path="/guru" element={<Guru />} />
      <Route path="/login" element={<Login />} />
    </Routes>
  )
}

export default App
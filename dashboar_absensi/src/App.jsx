import { Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Absensi from "./pages/Absensi";
import Siswa from "./pages/Siswa";
import Guru from "./pages/Guru";
import Login from "./pages/Login";
import Kehadiran from "./pages/Kehadiran";
import QRCodePage from "./pages/QR";
import DashboardLayout from "./layouts/DashboardLayout";

function App() {
  return (
    <Routes>
      {/* ROUTE DENGAN SIDEBAR */}
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/absensi" element={<Absensi />} />
        <Route path="/siswa" element={<Siswa />} />
        <Route path="/guru" element={<Guru />} />
        <Route path="/kehadiran" element={<Kehadiran />} />
        {/* <Route path="/qr" element={<QRCodePage />} /> */}
      </Route>

      {/* LOGIN TANPA SIDEBAR */}
      <Route path="/login" element={<Login />} />
    </Routes>
  );
}

export default App;

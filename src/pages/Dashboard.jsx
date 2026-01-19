import DashboardLayout from '../layouts/DashboardLayout'
import KpiCard from '../components/KpiCard'

export default function Dashboard() {
  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-6">
        Dashboard Absensi al-ma'arij
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KpiCard title="Total Siswa" value="520" />
        <KpiCard title="Total Guru" value="42" />
        <KpiCard title="Hadir Hari Ini" value="487" />
      </div>
    </DashboardLayout>
  )
}

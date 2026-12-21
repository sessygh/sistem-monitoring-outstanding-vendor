import { useState } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import Sidebar from "./components/Sidebar"
import Dashboard from "./views/Dashboard"
import Vendor from "./views/Vendor"
import Rig from "./views/Rig"
import Kategori from "./views/Kategori"
import Pembelian from "./views/Pembelian"
import Hutang from "./views/Hutang"
import Laporan from "./views/Laporan"
import User from "./views/User"
import Pengaturan from "./views/Pengaturan"

export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="app-layout">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((prev) => !prev)}
      />
      <main className={`main-content ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/vendor" element={<Vendor />} />
          <Route path="/rig" element={<Rig />} />
          <Route path="/kategori" element={<Kategori />} />
          <Route path="/pembelian" element={<Pembelian />} />
          <Route path="/input-pembelian" element={<Navigate to="/pembelian" replace />} />
          <Route path="/detail-invoice" element={<Navigate to="/pembelian" replace />} />
          <Route path="/outstanding" element={<Hutang />} />
          <Route path="/pembayaran" element={<Navigate to="/outstanding" replace />} />
          <Route path="/input-pembayaran" element={<Navigate to="/outstanding" replace />} />
          <Route path="/laporan" element={<Laporan />} />
          <Route
            path="/laporan-outstanding-vendor"
            element={<Navigate to="/laporan" replace />}
          />
          <Route path="/user" element={<User />} />
          <Route path="/pengaturan" element={<Pengaturan />} />
        </Routes>
      </main>
    </div>
  )
}
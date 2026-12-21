import { useMemo } from "react"
import { useNavigate } from "react-router-dom"
import Navbar from "../components/Navbar"
import StatCard from "../components/StatCard"
import LineChart from "../components/LineChart"
import PieChart from "../components/PieChart"
import InvoiceTable from "../components/InvoiceTable"
import { useHutangStore } from "../context/HutangContext"

export default function Dashboard() {
  const { invoices, vendors } = useHutangStore()
  const navigate = useNavigate()

  const totalOutstanding = useMemo(
    () => invoices.reduce((sum, inv) => sum + inv.outstanding, 0),
    [invoices]
  )

  const jumlahBelumLunas = useMemo(
    () => invoices.filter((inv) => inv.outstanding > 0).length,
    [invoices]
  )

  const keHalamanOutstanding = () => navigate("/outstanding")

  return (
    <>
      <Navbar />
      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold mb-1">Dashboard</h2>
            <p className="text-secondary mb-0">Ringkasan sistem monitoring Outstanding vendor</p>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-md-4">
            <StatCard
              title="Total Outstanding"
              value={`Rp${totalOutstanding.toLocaleString("id-ID")}`}
              subtitle="Total Outstanding Aktif"
              icon="bi bi-wallet2"
              color="#2563eb"
              onClick={keHalamanOutstanding}
            />
          </div>
          <div className="col-md-4">
            <StatCard
              title="Invoice"
              value={String(jumlahBelumLunas)}
              subtitle="Belum Lunas"
              icon="bi bi-file-earmark-text"
              color="#16a34a"
              onClick={keHalamanOutstanding}
            />
          </div>
          <div className="col-md-4">
            <StatCard
              title="Vendor"
              value={String(vendors.length)}
              subtitle="Vendor Terdaftar"
              icon="bi bi-building"
              color="#f59e0b"
              onClick={keHalamanOutstanding}
            />
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-7">
            <LineChart />
          </div>
          <div className="col-lg-5">
            <PieChart />
          </div>
        </div>

        <div className="row mt-4">
          <div className="col-12">
            <InvoiceTable />
          </div>
        </div>
      </div>
    </>
  )
}
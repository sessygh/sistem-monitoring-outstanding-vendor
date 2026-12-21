import { useState, useMemo } from "react"
import * as XLSX from "xlsx"
import Navbar from "../components/Navbar"
import { useHutangStore } from "../context/HutangContext"

export default function Laporan() {
  const { invoices, vendorSummary, showAlert } = useHutangStore()
  const [keyword, setKeyword] = useState("")
  const [filterStatus, setFilterStatus] = useState("")
  const [showDetail, setShowDetail] = useState(false)
  const [vendorDetail, setVendorDetail] = useState(null)

  const totalOutstanding = useMemo(
    () => invoices.reduce((sum, inv) => sum + inv.outstanding, 0),
    [invoices]
  )
  const vendorBelumLunasCount = useMemo(
    () => vendorSummary.filter((v) => v.outstanding > 0).length,
    [vendorSummary]
  )
  const vendorLunasCount = useMemo(
    () => vendorSummary.filter((v) => v.outstanding === 0).length,
    [vendorSummary]
  )
  const jumlahInvoiceBelumLunas = useMemo(
    () => invoices.filter((inv) => inv.outstanding > 0).length,
    [invoices]
  )
  const jumlahInvoiceLunas = useMemo(
    () => invoices.filter((inv) => inv.outstanding === 0).length,
    [invoices]
  )

  const dataTampil = useMemo(() => {
    return vendorSummary.filter((item) => {
      const cocokKeyword =
        !keyword || item.vendor.toLowerCase().includes(keyword.toLowerCase())
      const statusVendor = item.outstanding > 0 ? "Belum Lunas" : "Lunas"
      const cocokStatus = !filterStatus || statusVendor === filterStatus
      return cocokKeyword && cocokStatus
    })
  }, [vendorSummary, keyword, filterStatus])

  const invoiceVendorTerpilih = useMemo(() => {
    if (!vendorDetail) return []
    return invoices.filter((inv) => inv.vendor === vendorDetail.vendor)
  }, [invoices, vendorDetail])

  const formatRupiah = (val) => Number(val || 0).toLocaleString("id-ID")
  const formatTanggal = (tgl) =>
    tgl
      ? new Date(tgl).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric"
        })
      : "-"

  function exportExcel() {
    if (dataTampil.length === 0) {
      showAlert("Tidak ada data laporan untuk diekspor.", "warning")
      return
    }
    const rows = dataTampil.map((item, idx) => ({
      No: idx + 1,
      Vendor: item.vendor,
      "Total Invoice": item.jumlahInvoice,
      "Invoice Lunas": item.invoiceLunas,
      "Invoice Belum Lunas": item.invoiceBelumLunas,
      "Total Pembelian (Rp)": item.totalInvoice,
      "Total Dibayar (Rp)": item.totalPembayaran,
      "Sisa Outstanding (Rp)": item.outstanding,
      "Status Vendor": item.outstanding > 0 ? "Belum Lunas" : "Lunas"
    }))

    const worksheet = XLSX.utils.json_to_sheet(rows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Outstanding")
    XLSX.writeFile(workbook, "Laporan-Outstanding-Vendor.xlsx")
  }

  return (
    <>
      <Navbar />
      <div className="container-fluid py-3">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold mb-1">Laporan Outstanding Vendor</h3>
            <small className="text-secondary">
              Rekapitulasi saldo outstanding dan status invoice per vendor
            </small>
          </div>
          <button className="btn btn-success" onClick={exportExcel}>
            <i className="bi bi-file-earmark-excel me-2"></i>
            Export Excel (.xlsx)
          </button>
        </div>

        {/* 4 CARD */}
        <div className="row g-3 mb-4">
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body">
                <small className="text-secondary">Total Sisa Outstanding</small>
                <h4 className="fw-bold text-danger mt-2 mb-1">
                  Rp {formatRupiah(totalOutstanding)}
                </h4>
                {/* <small className="text-secondary">
                  Dari {vendorSummary.length} vendor terdaftar transaksi
                </small> */}
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body">
                <small className="text-secondary">Vendor Belum Lunas</small>
                <h4 className="fw-bold text-warning mt-2 mb-1">{vendorBelumLunasCount} Vendor</h4>
                {/* <small className="text-secondary">Masih memiliki sisa tagihan</small> */}
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body">
                <small className="text-secondary">Vendor Lunas</small>
                <h4 className="fw-bold text-success mt-2 mb-1">{vendorLunasCount} Vendor</h4>
                {/* <small className="text-secondary">Seluruh invoice vendor telah lunas</small> */}
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body">
                <small className="text-secondary">Total</small>
                <h4 className="fw-bold text-primary mt-2 mb-1">{invoices.length} Invoice</h4>
                <small className="text-secondary">
                  <span className="text-success fw-semibold">{jumlahInvoiceLunas} Lunas</span> •{" "}
                  <span className="text-danger fw-semibold">
                    {jumlahInvoiceBelumLunas} Belum Lunas
                  </span>
                </small>
              </div>
            </div>
          </div>
        </div>

        {/* FILTER */}
        <div className="card border-0 shadow-sm rounded-4 mb-4">
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-6">
                <input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  type="text"
                  className="form-control"
                  placeholder="Cari nama vendor..."
                />
              </div>
              <div className="col-md-4">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="form-select"
                >
                  <option value="">Semua Status Vendor</option>
                  <option value="Belum Lunas">Vendor Belum Lunas</option>
                  <option value="Lunas">Vendor Lunas</option>
                </select>
              </div>
              <div className="col-md-2">
                <button
                  className="btn btn-outline-secondary w-100"
                  onClick={() => {
                    setKeyword("")
                    setFilterStatus("")
                  }}
                >
                  <i className="bi bi-arrow-clockwise me-1"></i>
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* TABEL REKAP PER VENDOR DENGAN RINCIAN LUNAS / BELUM LUNAS */}
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>No</th>
                    <th>Vendor</th>
                    <th>Rincian Invoice</th>
                    <th>Total Pembelian</th>
                    <th>Total Dibayar</th>
                    <th>Sisa Outstanding</th>
                    <th>Status Vendor</th>
                    <th width="90">Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {dataTampil.map((item, index) => (
                    <tr key={item.vendor}>
                      <td>{index + 1}</td>
                      <td className="fw-semibold">{item.vendor}</td>
                      <td>
                        <div className="fw-semibold">{item.jumlahInvoice} Invoice</div>
                        <small>
                          <span className="text-success">{item.invoiceLunas} Lunas</span>
                          {" • "}
                          <span
                            className={
                              item.invoiceBelumLunas > 0 ? "text-danger fw-semibold" : "text-secondary"
                            }
                          >
                            {item.invoiceBelumLunas} Belum Lunas
                          </span>
                        </small>
                      </td>
                      <td>Rp {formatRupiah(item.totalInvoice)}</td>
                      <td className="text-success">Rp {formatRupiah(item.totalPembayaran)}</td>
                      <td className="fw-bold text-danger">Rp {formatRupiah(item.outstanding)}</td>
                      <td>
                        <span
                          className={`badge ${
                            item.outstanding > 0 ? "bg-warning text-dark" : "bg-success"
                          }`}
                        >
                          {item.outstanding > 0 ? "Belum Lunas" : "Lunas"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-info btn-sm"
                          title="Lihat Rincian Invoice Vendor"
                          onClick={() => {
                            setVendorDetail(item)
                            setShowDetail(true)
                          }}
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {dataTampil.length === 0 && (
                    <tr>
                      <td colSpan="8" className="text-center py-5 text-secondary">
                        Data laporan tidak ditemukan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* MODAL RINCIAN INVOICE VENDOR */}
        {showDetail && vendorDetail && (
          <div className="modal-backdrop-custom">
            <div className="modal-box" style={{ maxWidth: 740 }}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h4 className="fw-bold mb-0">{vendorDetail.vendor}</h4>
                  <small className="text-secondary">
                    Total {vendorDetail.jumlahInvoice} Invoice ({vendorDetail.invoiceLunas} Lunas,{" "}
                    {vendorDetail.invoiceBelumLunas} Belum Lunas)
                  </small>
                </div>
                <button className="btn-close" onClick={() => setShowDetail(false)}></button>
              </div>
              <div className="table-responsive mb-3">
                <table className="table table-bordered align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>No Invoice</th>
                      <th>Tanggal</th>
                      <th>Total</th>
                      <th>Dibayar</th>
                      <th>Sisa</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceVendorTerpilih.map((inv) => (
                      <tr key={inv.id}>
                        <td className="fw-semibold">{inv.invoice}</td>
                        <td>{formatTanggal(inv.tanggal)}</td>
                        <td>Rp {formatRupiah(inv.total)}</td>
                        <td className="text-success">Rp {formatRupiah(inv.dibayar)}</td>
                        <td className="text-danger fw-bold">Rp {formatRupiah(inv.outstanding)}</td>
                        <td>
                          <span
                            className={`badge ${
                              inv.status === "Lunas" ? "bg-success" : "bg-warning text-dark"
                            }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="text-end">
                <button className="btn btn-secondary" onClick={() => setShowDetail(false)}>
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
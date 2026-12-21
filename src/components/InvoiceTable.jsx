import { useMemo } from "react"
import { Link } from "react-router-dom"
import { useHutangStore } from "../context/HutangContext"

export default function InvoiceTable() {
  const { invoices } = useHutangStore()

  const invoiceTerbaru = useMemo(
    () => [...invoices].sort((a, b) => b.id - a.id).slice(0, 5),
    [invoices]
  )

  const formatRupiah = (val) => Number(val || 0).toLocaleString("id-ID")
  const formatTanggal = (tgl) =>
    tgl
      ? new Date(tgl).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        })
      : "-"

  return (
    <div className="card border-0 shadow-sm rounded-4">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="fw-bold mb-0">Invoice Terbaru</h4>
          <Link to="/pembelian" className="text-primary text-decoration-none">
            Lihat semua
          </Link>
        </div>

        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>No Invoice</th>
                <th>Tanggal</th>
                <th>Vendor</th>
                <th>Barang</th>
                <th>Nilai</th>
                <th>Sisa Outstanding</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {invoiceTerbaru.map((item) => (
                <tr key={item.id}>
                  <td className="fw-semibold">{item.invoice}</td>
                  <td>{formatTanggal(item.tanggal)}</td>
                  <td>{item.vendor}</td>
                  <td>{item.ringkasanBarang}</td>
                  <td>Rp {formatRupiah(item.total)}</td>
                  <td>Rp {formatRupiah(item.outstanding)}</td>
                  <td>
                    <span
                      className={`badge ${
                        item.status === "Lunas" ? "bg-success" : "bg-warning text-dark"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
              {invoiceTerbaru.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-secondary">
                    Belum ada data invoice.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
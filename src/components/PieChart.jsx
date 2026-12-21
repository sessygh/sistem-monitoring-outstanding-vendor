import { useRef, useState, useMemo } from "react"
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js"
import { Doughnut, getElementAtEvent } from "react-chartjs-2"
import { useHutangStore } from "../context/HutangContext"

ChartJS.register(ArcElement, Tooltip, Legend)

export default function PieChart() {
  const { vendorSummary } = useHutangStore()
  const chartRef = useRef(null)
  const [vendorTerpilih, setVendorTerpilih] = useState(null)

  const vendorData = useMemo(
    () =>
      vendorSummary
        .filter((v) => v.outstanding > 0)
        .map((v) => ({
          nama: v.vendor,
          total: v.outstanding,
          invoice: v.invoiceBelumLunas,
          keterangan: `Terdapat ${v.invoiceBelumLunas} invoice belum lunas pada ${v.vendor}.`
        })),
    [vendorSummary]
  )

  const chartData = {
    labels: vendorData.map((v) => v.nama),
    datasets: [
      {
        data: vendorData.map((v) => v.total),
        backgroundColor: ["#dc3545", "#0d6efd", "#ffc107", "#198754", "#6f42c1", "#fd7e14"],
        borderWidth: 2,
        hoverOffset: 12
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom" },
      tooltip: {
        callbacks: {
          label: (context) => `${context.label}: Rp ${Number(context.raw || 0).toLocaleString("id-ID")}`
        }
      }
    }
  }

  function handleChartClick(event) {
    if (!chartRef.current) return
    const elements = getElementAtEvent(chartRef.current, event)
    if (!elements.length) return
    setVendorTerpilih(vendorData[elements[0].index])
  }

  return (
    <div className="card border-0 shadow-sm rounded-4 h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-1">Outstanding per Vendor</h5>
        </div>

        <div style={{ height: 300, position: "relative" }}>
          <Doughnut
            ref={chartRef}
            data={chartData}
            options={chartOptions}
            onClick={handleChartClick}
          />
        </div>

        {vendorTerpilih && (
          <div className="card mt-4 border-0 bg-light rounded-4">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="fw-bold mb-1">Detail Outstanding</h6>
                  <span className="badge bg-danger">{vendorTerpilih.nama}</span>
                </div>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setVendorTerpilih(null)}
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>

              <hr />

              <div className="row g-3">
                <div className="col-md-4">
                  <small className="text-secondary">Vendor</small>
                  <div className="fw-semibold">{vendorTerpilih.nama}</div>
                </div>
                <div className="col-md-4">
                  <small className="text-secondary">Jumlah Invoice</small>
                  <div className="fw-semibold">{vendorTerpilih.invoice} Invoice</div>
                </div>
                <div className="col-md-4">
                  <small className="text-secondary">Outstanding</small>
                  <div className="fw-bold text-danger">
                    Rp {Number(vendorTerpilih.total || 0).toLocaleString("id-ID")}
                  </div>
                </div>
              </div>

              <div className="alert alert-warning mt-3 mb-0">
                <i className="bi bi-info-circle me-2"></i>
                <strong>Keterangan:</strong> {vendorTerpilih.keterangan}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
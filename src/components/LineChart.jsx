import { useState, useMemo } from "react"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from "chart.js"
import { Line } from "react-chartjs-2"
import { useHutangStore } from "../context/HutangContext"

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

export default function LineChart() {
  const { invoices } = useHutangStore()
  const [periode, setPeriode] = useState("gabungan")

  const dataMingguan = {
    labels: ["Minggu 1", "Minggu 2", "Minggu 3", "Minggu 4"],
    data: [8500000, 11200000, 9800000, 14500000]
  }

  const dataBulanan = useMemo(() => {
    const perBulan = Array(12).fill(0)
    invoices.forEach((inv) => {
      if (inv.tanggal) {
        const bulan = new Date(inv.tanggal).getMonth()
        if (!Number.isNaN(bulan)) {
          perBulan[bulan] += inv.outstanding
        }
      }
    })
    return {
      labels: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
      data: perBulan
    }
  }, [invoices])

  const chartData = useMemo(() => {
    if (periode === "mingguan") {
      return {
        labels: dataMingguan.labels,
        datasets: [
          {
            label: "Outstanding Mingguan",
            data: dataMingguan.data,
            borderColor: "#0d6efd",
            backgroundColor: "#0d6efd",
            tension: 0.4,
            fill: false,
            pointRadius: 5
          }
        ]
      }
    }

    if (periode === "bulanan") {
      return {
        labels: dataBulanan.labels,
        datasets: [
          {
            label: "Outstanding Bulanan",
            data: dataBulanan.data,
            borderColor: "#0d6efd",
            backgroundColor: "#0d6efd",
            tension: 0.4,
            fill: false,
            pointRadius: 5
          }
        ]
      }
    }

    return {
      labels: dataBulanan.labels,
      datasets: [
        {
          label: "Outstanding Bulanan",
          data: dataBulanan.data,
          borderColor: "#0d6efd",
          backgroundColor: "#0d6efd",
          tension: 0.4,
          fill: false,
          pointRadius: 5
        },
        {
          label: "Outstanding Mingguan",
          data: [null, null, null, null, null, null, null, 8500000, 11200000, 9800000, 14500000, 17000000],
          borderColor: "#dc3545",
          backgroundColor: "#dc3545",
          tension: 0.4,
          fill: false,
          pointRadius: 5
        }
      ]
    }
  }, [periode, dataBulanan])

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: "top" },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: Rp ${Number(context.raw || 0).toLocaleString("id-ID")}`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => "Rp " + Number(value).toLocaleString("id-ID")
        }
      }
    }
  }

  return (
    <div className="card border-0 shadow-sm rounded-4 h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold mb-1">Outstanding</h5>
            <small className="text-secondary">Grafik Outstanding Mingguan &amp; Bulanan</small>
          </div>

          <select
            value={periode}
            onChange={(e) => setPeriode(e.target.value)}
            className="form-select form-select-sm"
            style={{ width: 150 }}
          >
            <option value="mingguan">Mingguan</option>
            <option value="bulanan">Bulanan</option>
            <option value="gabungan">Mingguan + Bulanan</option>
          </select>
        </div>

        <div style={{ height: 350 }}>
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>
    </div>
  )
}
import { useState } from "react"
import Navbar from "../components/Navbar"
import { useHutangStore } from "../context/HutangContext"

const defaultSetting = {
  namaPerusahaan: "HUTANGKU SYSTEM",
  alamat: "",
  telepon: "",
  email: "",
  currency: "IDR",
  bahasa: "Indonesia",
  notifikasi: true
}

export default function Pengaturan() {
  const { showAlert, showConfirm } = useHutangStore()
  const [pengaturan, setPengaturan] = useState(() => {
    const raw = localStorage.getItem("pengaturanSistem")
    if (raw) {
      try {
        return JSON.parse(raw)
      } catch {
        return defaultSetting
      }
    }
    return defaultSetting
  })

  function simpanPengaturan(data = pengaturan) {
    localStorage.setItem("pengaturanSistem", JSON.stringify(data))
    showAlert("Pengaturan sistem berhasil disimpan.", "success")
  }

  function resetPengaturan() {
    showConfirm(
      "Kembalikan pengaturan ke pengaturan awal?",
      () => {
        setPengaturan(defaultSetting)
        localStorage.setItem("pengaturanSistem", JSON.stringify(defaultSetting))
        showAlert("Pengaturan berhasil dikembalikan ke awal.", "success")
      },
      "Reset Pengaturan",
      "warning"
    )
  }

  return (
    <>
      <Navbar />
      <div className="container-fluid">
        <div className="mb-4">
          <h3 className="fw-bold mb-1">Pengaturan Sistem</h3>
          <small className="text-secondary">Kelola pengaturan aplikasi HUTANGKU SYSTEM</small>
        </div>

        <div className="row g-4">
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body">
                <h5 className="fw-bold mb-4">
                  <i className="bi bi-building me-2"></i>
                  Informasi Perusahaan
                </h5>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Nama Perusahaan</label>
                  <input
                    value={pengaturan.namaPerusahaan}
                    onChange={(e) =>
                      setPengaturan({ ...pengaturan, namaPerusahaan: e.target.value })
                    }
                    type="text"
                    className="form-control"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Alamat</label>
                  <textarea
                    value={pengaturan.alamat}
                    onChange={(e) => setPengaturan({ ...pengaturan, alamat: e.target.value })}
                    className="form-control"
                    rows="3"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Nomor Telepon</label>
                  <input
                    value={pengaturan.telepon}
                    onChange={(e) => setPengaturan({ ...pengaturan, telepon: e.target.value })}
                    type="text"
                    className="form-control"
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold">Email</label>
                  <input
                    value={pengaturan.email}
                    onChange={(e) => setPengaturan({ ...pengaturan, email: e.target.value })}
                    type="email"
                    className="form-control"
                  />
                </div>
                <button className="btn btn-primary" onClick={() => simpanPengaturan()}>
                  <i className="bi bi-save me-2"></i>
                  Simpan Pengaturan
                </button>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body">
                <h5 className="fw-bold mb-4">
                  <i className="bi bi-gear me-2"></i>
                  Pengaturan Sistem
                </h5>
                <div className="mb-4">
                  <label className="form-label fw-semibold">Format Mata Uang</label>
                  <select
                    value={pengaturan.currency}
                    onChange={(e) => setPengaturan({ ...pengaturan, currency: e.target.value })}
                    className="form-select"
                  >
                    <option value="IDR">Rupiah (IDR)</option>
                    <option value="USD">Dollar (USD)</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold">Bahasa</label>
                  <select
                    value={pengaturan.bahasa}
                    onChange={(e) => setPengaturan({ ...pengaturan, bahasa: e.target.value })}
                    className="form-select"
                  >
                    <option value="Indonesia">Indonesia</option>
                    <option value="English">English</option>
                  </select>
                </div>
                <div className="form-check form-switch mb-4">
                  <input
                    checked={pengaturan.notifikasi}
                    onChange={(e) =>
                      setPengaturan({ ...pengaturan, notifikasi: e.target.checked })
                    }
                    className="form-check-input"
                    type="checkbox"
                    id="notifikasi"
                  />
                  <label className="form-check-label" htmlFor="notifikasi">
                    Aktifkan notifikasi
                  </label>
                </div>
                <div className="d-flex gap-2">
                  <button className="btn btn-primary" onClick={() => simpanPengaturan()}>
                    <i className="bi bi-check-circle me-2"></i>
                    Simpan
                  </button>
                  <button className="btn btn-outline-danger" onClick={resetPengaturan}>
                    <i className="bi bi-arrow-counterclockwise me-2"></i>
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
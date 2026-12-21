import { useState, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { useHutangStore } from "../context/HutangContext"

export default function Navbar() {
  const { invoices, showAlert, showConfirm } = useHutangStore()
  const navigate = useNavigate()

  const jumlahNotifikasi = useMemo(
    () => invoices.filter((inv) => inv.outstanding > 0).length,
    [invoices]
  )

  const [showSearch, setShowSearch] = useState(false)
  const [keyword, setKeyword] = useState("")
  const [showNotification, setShowNotification] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [modalTitle, setModalTitle] = useState("")
  const [modalType, setModalType] = useState("")
  const [pengaturan, setPengaturan] = useState({
    nama: "Administrator",
    email: "admin@hutangku.com",
    tampilan: "normal"
  })

  function toggleSearch() {
    setShowSearch((prev) => {
      if (prev) setKeyword("")
      return !prev
    })
  }

  function cari() {
    const kata = keyword.trim().toLowerCase()
    if (!kata) {
      showAlert("Masukkan kata menu yang ingin dicari.", "warning")
      return
    }
    if (kata.includes("dashboard") || kata.includes("beranda")) return navigate("/")
    if (kata.includes("vendor")) return navigate("/vendor")
    if (kata.includes("pembelian") || kata.includes("invoice")) return navigate("/pembelian")
    if (kata.includes("outstanding") || kata.includes("hutang") || kata.includes("pembayaran"))
      return navigate("/outstanding")
    if (kata.includes("laporan")) return navigate("/laporan")
    if (kata.includes("rig") || kata.includes("unit")) return navigate("/rig")
    if (kata.includes("kategori")) return navigate("/kategori")

    showAlert(`Menu "${keyword}" tidak ditemukan.`, "info")
  }

  function bukaProfil() {
    setShowProfile(false)
    setModalTitle("Profil Administrator")
    setModalType("profil")
    setShowProfileModal(true)
  }

  function bukaPengaturan() {
    setShowProfile(false)
    setModalTitle("Pengaturan")
    setModalType("pengaturan")
    setShowProfileModal(true)
  }

  function simpanPengaturan() {
    localStorage.setItem("pengaturanAdministrator", JSON.stringify(pengaturan))
    setShowProfileModal(false)
    showAlert("Pengaturan administrator berhasil disimpan.", "success")
  }

  function logout() {
    setShowProfile(false)
    showConfirm(
      "Apakah Anda yakin ingin keluar dari sistem?",
      () => {
        showAlert("Anda telah keluar dari sistem.", "info")
        navigate("/")
      },
      "Keluar Sistem",
      "warning"
    )
  }

  return (
    <header className="navbar-custom">
      <div className="navbar-actions">
        {/* SEARCH */}
        <div className="search-wrapper">
          <button className="nav-button" title="Cari" onClick={toggleSearch}>
            <i className="bi bi-search"></i>
          </button>

          {showSearch && (
            <div className="search-box">
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyUp={(e) => e.key === "Enter" && cari()}
                type="text"
                placeholder="Cari menu..."
                autoFocus
              />
              <button className="search-submit" onClick={cari}>
                <i className="bi bi-search"></i>
              </button>
            </div>
          )}
        </div>

        {/* NOTIFICATION */}
        <button
          className="nav-button notification-button"
          title="Notifikasi"
          onClick={() => setShowNotification(!showNotification)}
        >
          <i className="bi bi-bell"></i>
          {jumlahNotifikasi > 0 && <span className="notification-badge">{jumlahNotifikasi}</span>}
        </button>

        {/* ADMINISTRATOR */}
        <div className="profile-wrapper">
          <button className="profile-button" onClick={() => setShowProfile(!showProfile)}>
            <span className="profile-icon">
              <i className="bi bi-person-circle"></i>
            </span>
            <span>Administrator</span>
            <i className="bi bi-chevron-down ms-2"></i>
          </button>

          {showProfile && (
            <div className="profile-menu">
              <div className="profile-header">
                <div className="profile-big-icon">
                  <i className="bi bi-person-circle"></i>
                </div>
                <div>
                  <strong>Administrator</strong>
                  <small>Administrator Sistem</small>
                </div>
              </div>

              <div className="profile-divider"></div>

              <button className="profile-menu-item" onClick={bukaProfil}>
                <i className="bi bi-person"></i>
                <span>Profil</span>
              </button>

              <button className="profile-menu-item" onClick={bukaPengaturan}>
                <i className="bi bi-gear"></i>
                <span>Pengaturan</span>
              </button>

              <div className="profile-divider"></div>

              <button className="profile-menu-item logout" onClick={logout}>
                <i className="bi bi-box-arrow-right"></i>
                <span>Keluar</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* NOTIFICATION POPUP */}
      {showNotification && (
        <div className="notification-popup">
          <div className="notification-title">
            <strong>Notifikasi</strong>
            <button onClick={() => setShowNotification(false)}>×</button>
          </div>

          {jumlahNotifikasi > 0 ? (
            <div className="notification-item">
              <i className="bi bi-exclamation-circle text-warning"></i>
              <div>
                <strong>Outstanding</strong>
                <small>Terdapat {jumlahNotifikasi} invoice yang belum lunas.</small>
              </div>
            </div>
          ) : (
            <div className="notification-empty">
              <i className="bi bi-check-circle"></i>
              <span>Tidak ada notifikasi.</span>
            </div>
          )}
        </div>
      )}

      {/* PROFILE MODAL */}
      {showProfileModal && (
        <div
          className="modal-backdrop-custom"
          onClick={(e) => e.target === e.currentTarget && setShowProfileModal(false)}
        >
          <div className="modal-box" style={{ maxWidth: 500 }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="mb-0">{modalTitle}</h4>
              <button className="btn-close" onClick={() => setShowProfileModal(false)}></button>
            </div>

            {modalType === "profil" && (
              <div>
                <div className="text-center mb-4">
                  <div
                    className="profile-big-icon mx-auto mb-2"
                    style={{ width: 75, height: 75, fontSize: 45 }}
                  >
                    <i className="bi bi-person-circle"></i>
                  </div>
                  <h5>Administrator</h5>
                  <p className="text-secondary">Administrator Sistem</p>
                </div>

                <div className="d-flex justify-content-between py-3 border-bottom">
                  <span>Nama</span>
                  <strong>Administrator</strong>
                </div>
                <div className="d-flex justify-content-between py-3 border-bottom">
                  <span>Role</span>
                  <strong>Administrator</strong>
                </div>
                <div className="d-flex justify-content-between py-3 border-bottom">
                  <span>Status</span>
                  <span className="badge bg-success">Aktif</span>
                </div>
              </div>
            )}

            {modalType === "pengaturan" && (
              <div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Nama Pengguna</label>
                  <input
                    value={pengaturan.nama}
                    onChange={(e) => setPengaturan({ ...pengaturan, nama: e.target.value })}
                    className="form-control"
                    type="text"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Email</label>
                  <input
                    value={pengaturan.email}
                    onChange={(e) => setPengaturan({ ...pengaturan, email: e.target.value })}
                    className="form-control"
                    type="email"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Tampilan</label>
                  <select
                    value={pengaturan.tampilan}
                    onChange={(e) => setPengaturan({ ...pengaturan, tampilan: e.target.value })}
                    className="form-select"
                  >
                    <option value="normal">Normal</option>
                    <option value="compact">Compact</option>
                  </select>
                </div>
                <div className="text-end">
                  <button
                    className="btn btn-secondary me-2"
                    onClick={() => setShowProfileModal(false)}
                  >
                    Batal
                  </button>
                  <button className="btn btn-primary" onClick={simpanPengaturan}>
                    <i className="bi bi-save me-1"></i>
                    Simpan
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
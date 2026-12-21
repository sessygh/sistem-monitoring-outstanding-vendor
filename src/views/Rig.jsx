import { useState, useMemo } from "react"
import Navbar from "../components/Navbar"
import { useHutangStore } from "../context/HutangContext"

export default function Rig() {
  const { rigs, setRigs, showAlert, showConfirm } = useHutangStore()
  const [keyword, setKeyword] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [showDetail, setShowDetail] = useState(false)
  const [modeEdit, setModeEdit] = useState(false)
  const [detail, setDetail] = useState(null)
  const [form, setForm] = useState({ id: null, nama: "", kode: "", lokasi: "", status: "Aktif" })

  const dataTampil = useMemo(() => {
    const k = keyword.toLowerCase()
    return rigs.filter(
      (item) =>
        item.nama.toLowerCase().includes(k) ||
        item.kode.toLowerCase().includes(k) ||
        (item.lokasi || "").toLowerCase().includes(k)
    )
  }, [rigs, keyword])

  function bukaTambah() {
    setModeEdit(false)
    setForm({ id: null, nama: "", kode: "", lokasi: "", status: "Aktif" })
    setShowForm(true)
  }

  function editData(item) {
    setModeEdit(true)
    setForm({ ...item })
    setShowForm(true)
  }

  function simpanData() {
    if (!form.nama.trim() || !form.kode.trim()) {
      showAlert("Nama dan kode rig/unit wajib diisi.", "warning")
      return
    }
    if (modeEdit) {
      setRigs((prev) => prev.map((item) => (item.id === form.id ? { ...form } : item)))
      showAlert("Data rig/unit berhasil diperbarui.", "success")
    } else {
      const idBaru = rigs.length > 0 ? Math.max(...rigs.map((i) => i.id)) + 1 : 1
      setRigs((prev) => [...prev, { ...form, id: idBaru }])
      showAlert("Rig/unit berhasil ditambahkan.", "success")
    }
    setShowForm(false)
  }

  function hapusData(id) {
    showConfirm(
      "Apakah Anda yakin ingin menghapus rig/unit ini?",
      () => {
        setRigs((prev) => prev.filter((item) => item.id !== id))
        showAlert("Rig/unit berhasil dihapus.", "success")
      },
      "Hapus Rig / Unit",
      "danger"
    )
  }

  return (
    <>
      <Navbar />
      <div className="container-fluid py-3">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold mb-1">Rig / Unit</h3>
            <small className="text-secondary">Kelola data rig atau unit</small>
          </div>
          <button className="btn btn-primary" onClick={bukaTambah}>
            <i className="bi bi-plus-circle me-2"></i>
            Tambah Rig / Unit
          </button>
        </div>

        <div className="card shadow-sm border-0 rounded-4 mb-4">
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-10">
                <input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  type="text"
                  className="form-control"
                  placeholder="Cari nama rig / unit..."
                />
              </div>
              <div className="col-md-2">
                <button className="btn btn-success w-100" onClick={() => setKeyword(keyword.trim())}>
                  <i className="bi bi-search me-1"></i>
                  Cari
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="card shadow-sm border-0 rounded-4">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th width="70">No</th>
                    <th>Nama Rig / Unit</th>
                    <th>Kode</th>
                    <th>Lokasi</th>
                    <th>Status</th>
                    <th width="170">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {dataTampil.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td className="fw-semibold">{item.nama}</td>
                      <td>{item.kode}</td>
                      <td>{item.lokasi || "-"}</td>
                      <td>
                        <span
                          className={`badge ${
                            item.status === "Aktif" ? "bg-success" : "bg-secondary"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-info btn-sm me-1"
                          title="Lihat"
                          onClick={() => {
                            setDetail({ ...item })
                            setShowDetail(true)
                          }}
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          className="btn btn-warning btn-sm me-1"
                          title="Edit"
                          onClick={() => editData(item)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          title="Hapus"
                          onClick={() => hapusData(item.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {dataTampil.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center py-5 text-secondary">
                        <i className="bi bi-inbox" style={{ fontSize: 40 }}></i>
                        <div className="mt-2">Data rig / unit tidak ditemukan</div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {showForm && (
          <div className="modal-backdrop-custom">
            <div className="modal-box">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold mb-0">
                  {modeEdit ? "Edit Rig / Unit" : "Tambah Rig / Unit"}
                </h4>
                <button className="btn-close" onClick={() => setShowForm(false)}></button>
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Nama Rig / Unit</label>
                <input
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  type="text"
                  className="form-control"
                  placeholder="Contoh: ARJ-06"
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Kode Rig / Unit</label>
                <input
                  value={form.kode}
                  onChange={(e) => setForm({ ...form, kode: e.target.value })}
                  type="text"
                  className="form-control"
                  placeholder="Contoh: ARJ-06"
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Lokasi</label>
                <input
                  value={form.lokasi}
                  onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
                  type="text"
                  className="form-control"
                  placeholder="Masukkan lokasi"
                />
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="form-select"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Tidak Aktif">Tidak Aktif</option>
                </select>
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Batal
                </button>
                <button className="btn btn-primary" onClick={simpanData}>
                  <i className="bi bi-save me-2"></i>
                  {modeEdit ? "Update Data" : "Simpan"}
                </button>
              </div>
            </div>
          </div>
        )}

        {showDetail && detail && (
          <div className="modal-backdrop-custom">
            <div className="modal-box">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold mb-0">Detail Rig / Unit</h4>
                <button className="btn-close" onClick={() => setShowDetail(false)}></button>
              </div>
              <table className="table">
                <tbody>
                  <tr>
                    <th width="180">Nama</th>
                    <td>{detail.nama}</td>
                  </tr>
                  <tr>
                    <th>Kode</th>
                    <td>{detail.kode}</td>
                  </tr>
                  <tr>
                    <th>Lokasi</th>
                    <td>{detail.lokasi || "-"}</td>
                  </tr>
                  <tr>
                    <th>Status</th>
                    <td>
                      <span
                        className={`badge ${
                          detail.status === "Aktif" ? "bg-success" : "bg-secondary"
                        }`}
                      >
                        {detail.status}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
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
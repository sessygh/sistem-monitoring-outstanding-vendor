import { useState, useMemo } from "react"
import Navbar from "../components/Navbar"
import { useHutangStore } from "../context/HutangContext"

export default function Kategori() {
  const { categories, setCategories, showAlert, showConfirm } = useHutangStore()
  const [keyword, setKeyword] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [showDetail, setShowDetail] = useState(false)
  const [modeEdit, setModeEdit] = useState(false)
  const [detail, setDetail] = useState(null)
  const [form, setForm] = useState({ id: null, nama: "", keterangan: "" })

  const dataTampil = useMemo(() => {
    const k = keyword.toLowerCase()
    return categories.filter(
      (item) =>
        item.nama.toLowerCase().includes(k) ||
        (item.keterangan || "").toLowerCase().includes(k)
    )
  }, [categories, keyword])

  function bukaTambah() {
    setModeEdit(false)
    setForm({ id: null, nama: "", keterangan: "" })
    setShowForm(true)
  }

  function editData(item) {
    setModeEdit(true)
    setForm({ ...item })
    setShowForm(true)
  }

  function simpanData() {
    if (!form.nama.trim()) {
      showAlert("Nama kategori wajib diisi.", "warning")
      return
    }
    if (modeEdit) {
      setCategories((prev) => prev.map((item) => (item.id === form.id ? { ...form } : item)))
      showAlert("Kategori berhasil diperbarui.", "success")
    } else {
      const idBaru = categories.length > 0 ? Math.max(...categories.map((i) => i.id)) + 1 : 1
      setCategories((prev) => [...prev, { ...form, id: idBaru }])
      showAlert("Kategori berhasil ditambahkan.", "success")
    }
    setShowForm(false)
  }

  function hapusData(id) {
    showConfirm(
      "Apakah Anda yakin ingin menghapus kategori ini?",
      () => {
        setCategories((prev) => prev.filter((item) => item.id !== id))
        showAlert("Kategori berhasil dihapus.", "success")
      },
      "Hapus Kategori",
      "danger"
    )
  }

  return (
    <>
      <Navbar />
      <div className="container-fluid py-3">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold mb-1">Kategori Barang</h3>
            <small className="text-secondary">Kelola kategori barang</small>
          </div>
          <button className="btn btn-primary" onClick={bukaTambah}>
            <i className="bi bi-plus-circle me-2"></i>
            Tambah Kategori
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
                  placeholder="Cari kategori barang..."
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
                    <th>Nama Kategori</th>
                    <th>Keterangan</th>
                    <th width="170">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {dataTampil.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td className="fw-semibold">{item.nama}</td>
                      <td>{item.keterangan || "-"}</td>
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
                      <td colSpan="4" className="text-center py-5 text-secondary">
                        <i className="bi bi-inbox" style={{ fontSize: 40 }}></i>
                        <div className="mt-2">Kategori belum tersedia</div>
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
                  {modeEdit ? "Edit Kategori" : "Tambah Kategori"}
                </h4>
                <button className="btn-close" onClick={() => setShowForm(false)}></button>
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Nama Kategori</label>
                <input
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  type="text"
                  className="form-control"
                  placeholder="Contoh: Filter"
                />
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold">Keterangan</label>
                <textarea
                  value={form.keterangan}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                  className="form-control"
                  rows="3"
                  placeholder="Masukkan keterangan kategori"
                />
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
                <h4 className="fw-bold mb-0">Detail Kategori</h4>
                <button className="btn-close" onClick={() => setShowDetail(false)}></button>
              </div>
              <table className="table">
                <tbody>
                  <tr>
                    <th width="180">Nama Kategori</th>
                    <td>{detail.nama}</td>
                  </tr>
                  <tr>
                    <th>Keterangan</th>
                    <td>{detail.keterangan || "-"}</td>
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
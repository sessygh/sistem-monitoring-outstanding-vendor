import { useState, useMemo } from "react"
import Navbar from "../components/Navbar"
import { useHutangStore } from "../context/HutangContext"

export default function Vendor() {
  const { vendors, setVendors, showAlert, showConfirm } = useHutangStore()
  const [keyword, setKeyword] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [showDetail, setShowDetail] = useState(false)
  const [modeEdit, setModeEdit] = useState(false)
  const [detail, setDetail] = useState(null)
  const [form, setForm] = useState({ id: null, nama: "", telepon: "", alamat: "" })

  const dataTampil = useMemo(() => {
    const k = keyword.toLowerCase()
    return vendors.filter((item) => item.nama.toLowerCase().includes(k))
  }, [vendors, keyword])

  function bukaTambah() {
    setModeEdit(false)
    setForm({ id: null, nama: "", telepon: "", alamat: "" })
    setShowModal(true)
  }

  function editData(item) {
    setModeEdit(true)
    setForm({ ...item })
    setShowModal(true)
  }

  function simpanData() {
    if (!form.nama.trim()) {
      showAlert("Nama vendor wajib diisi.", "warning")
      return
    }
    if (modeEdit) {
      setVendors((prev) => prev.map((item) => (item.id === form.id ? { ...form } : item)))
      showAlert("Data vendor berhasil diperbarui.", "success")
    } else {
      const idBaru = vendors.length ? Math.max(...vendors.map((i) => i.id)) + 1 : 1
      setVendors((prev) => [...prev, { ...form, id: idBaru }])
      showAlert("Vendor berhasil ditambahkan.", "success")
    }
    setShowModal(false)
  }

  function hapusData(id) {
    showConfirm(
      "Yakin ingin menghapus vendor ini?",
      () => {
        setVendors((prev) => prev.filter((item) => item.id !== id))
        showAlert("Vendor berhasil dihapus.", "success")
      },
      "Hapus Vendor",
      "danger"
    )
  }

  return (
    <>
      <Navbar />
      <div className="container-fluid py-3">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold mb-1">Vendor</h3>
            <small className="text-secondary">Kelola data vendor</small>
          </div>
          <button className="btn btn-primary" onClick={bukaTambah}>
            <i className="bi bi-plus-circle me-2"></i>
            Tambah Vendor
          </button>
        </div>

        <div className="card border-0 shadow-sm rounded-4 mb-4">
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-10">
                <input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  type="text"
                  className="form-control"
                  placeholder="Cari nama vendor..."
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

        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th width="70">No</th>
                    <th>Nama Vendor</th>
                    <th>Telepon</th>
                    <th>Alamat</th>
                    <th width="160">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {dataTampil.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td className="fw-semibold">{item.nama}</td>
                      <td>{item.telepon || "-"}</td>
                      <td>{item.alamat || "-"}</td>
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
                      <td colSpan="5" className="text-center text-secondary py-5">
                        <i className="bi bi-inbox" style={{ fontSize: 40 }}></i>
                        <div className="mt-2">Data vendor belum tersedia</div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {showModal && (
          <div className="modal-backdrop-custom">
            <div className="modal-box">
              <div className="d-flex justify-content-between mb-4">
                <h4 className="fw-bold">{modeEdit ? "Edit Vendor" : "Tambah Vendor"}</h4>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Nama Vendor</label>
                <input
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="form-control"
                  placeholder="Masukkan nama vendor"
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Nomor Telepon</label>
                <input
                  value={form.telepon}
                  onChange={(e) => setForm({ ...form, telepon: e.target.value })}
                  className="form-control"
                  placeholder="Masukkan nomor telepon"
                />
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold">Alamat</label>
                <textarea
                  value={form.alamat}
                  onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                  className="form-control"
                  rows="3"
                  placeholder="Masukkan alamat vendor"
                />
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Batal
                </button>
                <button className="btn btn-primary" onClick={simpanData}>
                  <i className="bi bi-save me-2"></i>
                  {modeEdit ? "Update" : "Simpan"}
                </button>
              </div>
            </div>
          </div>
        )}

        {showDetail && detail && (
          <div className="modal-backdrop-custom">
            <div className="modal-box">
              <div className="d-flex justify-content-between mb-4">
                <h4 className="fw-bold">Detail Vendor</h4>
                <button className="btn-close" onClick={() => setShowDetail(false)}></button>
              </div>
              <table className="table">
                <tbody>
                  <tr>
                    <th width="150">Nama</th>
                    <td>{detail.nama}</td>
                  </tr>
                  <tr>
                    <th>Telepon</th>
                    <td>{detail.telepon || "-"}</td>
                  </tr>
                  <tr>
                    <th>Alamat</th>
                    <td>{detail.alamat || "-"}</td>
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
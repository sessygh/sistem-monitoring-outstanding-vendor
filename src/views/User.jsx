import { useState, useEffect } from "react"
import Navbar from "../components/Navbar"
import { useHutangStore } from "../context/HutangContext"

const dataAwal = [
  {
    id: 1,
    nama: "Administrator",
    username: "admin",
    password: "admin123",
    role: "Admin",
    status: "Aktif"
  }
]

export default function User() {
  const { showAlert, showConfirm } = useHutangStore()
  const [users, setUsers] = useState(() => {
    const raw = localStorage.getItem("dataUsers")
    if (raw) {
      try {
        return JSON.parse(raw)
      } catch {
        return dataAwal
      }
    }
    return dataAwal
  })

  const [showForm, setShowForm] = useState(false)
  const [modeEdit, setModeEdit] = useState(false)
  const [form, setForm] = useState({
    id: null,
    nama: "",
    username: "",
    password: "",
    role: "Staff",
    status: "Aktif"
  })

  useEffect(() => {
    localStorage.setItem("dataUsers", JSON.stringify(users))
  }, [users])

  function bukaTambah() {
    setModeEdit(false)
    setForm({ id: null, nama: "", username: "", password: "", role: "Staff", status: "Aktif" })
    setShowForm(true)
  }

  function editUser(user) {
    setModeEdit(true)
    setForm({ ...user })
    setShowForm(true)
  }

  function simpanUser() {
    if (!form.nama || !form.username || !form.password) {
      showAlert("Mohon lengkapi nama, username, dan password user.", "warning")
      return
    }
    if (modeEdit) {
      setUsers((prev) => prev.map((u) => (u.id === form.id ? { ...form } : u)))
      showAlert("Data user berhasil diperbarui.", "success")
    } else {
      const idBaru = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1
      setUsers((prev) => [...prev, { ...form, id: idBaru }])
      showAlert("User berhasil ditambahkan.", "success")
    }
    setShowForm(false)
  }

  function hapusUser(id) {
    showConfirm(
      "Apakah Anda yakin ingin menghapus user ini?",
      () => {
        setUsers((prev) => prev.filter((u) => u.id !== id))
        showAlert("User berhasil dihapus.", "success")
      },
      "Hapus User",
      "danger"
    )
  }

  return (
    <>
      <Navbar />
      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold mb-1">Manajemen User</h3>
            <small className="text-secondary">Kelola pengguna yang dapat mengakses sistem</small>
          </div>
          <button className="btn btn-primary" onClick={bukaTambah}>
            <i className="bi bi-person-plus me-2"></i>
            Tambah User
          </button>
        </div>

        <div className="card shadow-sm border-0 rounded-4">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>No</th>
                    <th>Nama</th>
                    <th>Username</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th width="170">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, index) => (
                    <tr key={user.id}>
                      <td>{index + 1}</td>
                      <td>{user.nama}</td>
                      <td>{user.username}</td>
                      <td>
                        <span className="badge bg-primary">{user.role}</span>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            user.status === "Aktif" ? "bg-success" : "bg-secondary"
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-warning btn-sm me-1"
                          title="Edit"
                          onClick={() => editUser(user)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          title="Hapus"
                          onClick={() => hapusUser(user.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center py-5 text-secondary">
                        <i className="bi bi-people" style={{ fontSize: 40 }}></i>
                        <div className="mt-2">Belum ada user</div>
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
            <div className="modal-box" style={{ maxWidth: 600 }}>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold">{modeEdit ? "Edit User" : "Tambah User"}</h4>
                <button className="btn-close" onClick={() => setShowForm(false)}></button>
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Nama Lengkap</label>
                <input
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  type="text"
                  className="form-control"
                  placeholder="Masukkan nama lengkap"
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Username</label>
                <input
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  type="text"
                  className="form-control"
                  placeholder="Masukkan username"
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Password</label>
                <input
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  type="password"
                  className="form-control"
                  placeholder="Masukkan password"
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="form-select"
                >
                  <option value="Admin">Admin</option>
                  <option value="Staff">Staff</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="form-select"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Batal
                </button>
                <button className="btn btn-primary" onClick={simpanUser}>
                  <i className="bi bi-save me-2"></i>
                  Simpan
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
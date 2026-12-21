import { useState, useMemo } from "react"
import Navbar from "../components/Navbar"
import { useHutangStore } from "../context/HutangContext"

export default function Pembelian() {
  const {
    vendors,
    rawInvoices,
    setRawInvoices,
    invoices,
    payments,
    setPayments,
    showAlert,
    showConfirm
  } = useHutangStore()

  const [keyword, setKeyword] = useState("")
  const [filterTanggal, setFilterTanggal] = useState("")
  const [filterStatus, setFilterStatus] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [showDetail, setShowDetail] = useState(false)
  const [modeEdit, setModeEdit] = useState(false)
  const [detail, setDetail] = useState(null)

  const [form, setForm] = useState({
    id: null,
    invoice: "",
    tanggal: "",
    vendor: "",
    items: [{ nama: "", qty: "1", harga: "0" }],
    status: "Belum Lunas"
  })

  const totalForm = useMemo(
    () =>
      form.items.reduce(
        (sum, item) => sum + Number(item.qty || 0) * Number(item.harga || 0),
        0
      ),
    [form.items]
  )

  const dataTampil = useMemo(() => {
    return invoices.filter((item) => {
      const teks = keyword.toLowerCase()
      const cocokNamaBarang = item.items.some((it) => it.nama.toLowerCase().includes(teks))
      const cari =
        !teks ||
        String(item.invoice || "").toLowerCase().includes(teks) ||
        item.vendor.toLowerCase().includes(teks) ||
        cocokNamaBarang
      const tanggal = !filterTanggal || item.tanggal === filterTanggal
      const status = !filterStatus || item.status === filterStatus
      return cari && tanggal && status
    })
  }, [invoices, keyword, filterTanggal, filterStatus])

  const formatRupiah = (val) => Number(val || 0).toLocaleString("id-ID")
  const formatTanggal = (val) =>
    val
      ? new Date(val).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric"
        })
      : "-"

  function tambahBarisBarang() {
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, { nama: "", qty: "1", harga: "0" }]
    }))
  }

  function hapusBarisBarang(index) {
    if (form.items.length > 1) {
      setForm((prev) => ({
        ...prev,
        items: prev.items.filter((_, idx) => idx !== index)
      }))
    }
  }

  function updateItem(index, field, value) {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((it, idx) => (idx === index ? { ...it, [field]: value } : it))
    }))
  }

  function tambahData() {
    setModeEdit(false)
    setForm({
      id: null,
      invoice: "",
      tanggal: new Date().toISOString().substring(0, 10),
      vendor: "",
      items: [{ nama: "", qty: "1", harga: "0" }],
      status: "Belum Lunas"
    })
    setShowForm(true)
  }

  function editData(item) {
    setModeEdit(true)
    setForm({
      id: item.id,
      invoice: item.invoice,
      tanggal: item.tanggal,
      vendor: item.vendor,
      items: item.items.map((it) => ({
        nama: it.nama,
        qty: String(it.qty),
        harga: String(it.harga)
      })),
      status: item.status
    })
    setShowForm(true)
  }

  function simpanData() {
    if (!form.tanggal || !form.vendor) {
      showAlert("Tanggal dan Vendor wajib diisi.", "warning")
      return
    }

    const itemTidakValid = form.items.some(
      (it) => !it.nama.trim() || Number(it.qty || 0) <= 0 || Number(it.harga || 0) <= 0
    )
    if (itemTidakValid) {
      showAlert(
        "Pastikan semua baris barang memiliki Nama Barang, Qty (> 0), dan Harga (> 0).",
        "warning"
      )
      return
    }

    const itemsBersih = form.items.map((it) => ({
      nama: it.nama.trim(),
      qty: Number(it.qty),
      harga: Number(it.harga),
      subtotal: Number(it.qty) * Number(it.harga)
    }))
    const totalKeseluruhan = itemsBersih.reduce((sum, it) => sum + it.subtotal, 0)

    let idTarget = form.id
    let nomorInvoice = form.invoice

    if (modeEdit) {
      setRawInvoices((prev) =>
        prev.map((item) =>
          item.id === idTarget
            ? {
                id: idTarget,
                invoice: nomorInvoice,
                tanggal: form.tanggal,
                vendor: form.vendor,
                items: itemsBersih,
                total: totalKeseluruhan
              }
            : item
        )
      )
      showAlert("Data pembelian berhasil diperbarui.", "success")
    } else {
      idTarget = rawInvoices.length ? Math.max(...rawInvoices.map((i) => Number(i.id))) + 1 : 1
      nomorInvoice = "INV-" + String(idTarget).padStart(3, "0")
      setRawInvoices((prev) => [
        ...prev,
        {
          id: idTarget,
          invoice: nomorInvoice,
          tanggal: form.tanggal,
          vendor: form.vendor,
          items: itemsBersih,
          total: totalKeseluruhan
        }
      ])
      showAlert("Pembelian berhasil ditambahkan.", "success")
    }

    if (form.status === "Lunas") {
      const sudahDibayar = payments
        .filter((p) => p.invoice === nomorInvoice)
        .reduce((sum, p) => sum + Number(p.jumlah || 0), 0)
      const sisa = totalKeseluruhan - sudahDibayar
      if (sisa > 0) {
        const idPay = payments.length ? Math.max(...payments.map((p) => Number(p.id))) + 1 : 1
        setPayments((prev) => [
          ...prev,
          {
            id: idPay,
            tanggal: form.tanggal,
            invoice: nomorInvoice,
            vendor: form.vendor,
            jumlah: sisa,
            metode: "Transfer",
            keterangan: "Pelunasan otomatis dari transaksi pembelian"
          }
        ])
      }
    } else if (form.status === "Belum Lunas" && modeEdit) {
      setPayments((prev) => prev.filter((p) => p.invoice !== nomorInvoice))
    }

    setShowForm(false)
  }

  function hapusData(id) {
    showConfirm(
      "Apakah Anda yakin ingin menghapus data pembelian ini?",
      () => {
        const target = rawInvoices.find((item) => item.id === id)
        setRawInvoices((prev) => prev.filter((item) => item.id !== id))
        if (target) {
          setPayments((prev) => prev.filter((p) => p.invoice !== target.invoice))
        }
        showAlert("Data pembelian berhasil dihapus.", "success")
      },
      "Hapus Pembelian",
      "danger"
    )
  }

  return (
    <>
      <Navbar />
      <div className="container-fluid py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold mb-1">Data Pembelian &amp; Invoice</h3>
            <small className="text-secondary">
              Kelola transaksi pembelian dan rincian invoice vendor
            </small>
          </div>
          <button className="btn btn-primary" onClick={tambahData}>
            <i className="bi bi-plus-circle me-2"></i>
            Tambah Pembelian
          </button>
        </div>

        <div className="card border-0 shadow-sm rounded-4 mb-4">
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-5">
                <input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  type="text"
                  className="form-control"
                  placeholder="Cari no invoice / vendor / nama barang..."
                />
              </div>
              <div className="col-md-3">
                <input
                  value={filterTanggal}
                  onChange={(e) => setFilterTanggal(e.target.value)}
                  type="date"
                  className="form-control"
                />
              </div>
              <div className="col-md-2">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="form-select"
                >
                  <option value="">Semua Status</option>
                  <option value="Belum Lunas">Belum Lunas</option>
                  <option value="Lunas">Lunas</option>
                </select>
              </div>
              <div className="col-md-2">
                <button
                  className="btn btn-outline-secondary w-100"
                  onClick={() => {
                    setKeyword("")
                    setFilterTanggal("")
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

        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>No</th>
                    <th>No Invoice</th>
                    <th>Tanggal</th>
                    <th>Vendor</th>
                    <th>Daftar Barang</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th width="160">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {dataTampil.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td className="fw-bold text-primary">{item.invoice}</td>
                      <td>{formatTanggal(item.tanggal)}</td>
                      <td>{item.vendor}</td>
                      <td>
                        <div>{item.ringkasanBarang}</div>
                        <small className="text-secondary">{item.items.length} jenis barang</small>
                      </td>
                      <td className="fw-semibold">Rp {formatRupiah(item.total)}</td>
                      <td>
                        <span
                          className={`badge ${
                            item.status === "Lunas" ? "bg-success" : "bg-warning text-dark"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-info btn-sm me-1"
                          title="Detail Invoice"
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
                      <td colSpan="8" className="text-center py-5 text-secondary">
                        <i className="bi bi-inbox fs-1"></i>
                        <div className="mt-2">Data pembelian tidak ditemukan</div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* MODAL TAMBAH / EDIT MULTI-BARANG */}
        {showForm && (
          <div className="modal-backdrop-custom">
            <div className="modal-box modal-lg-custom">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold mb-0">
                  {modeEdit ? `Edit Pembelian (${form.invoice})` : "Tambah Pembelian"}
                </h4>
                <button className="btn-close" onClick={() => setShowForm(false)}></button>
              </div>

              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Tanggal</label>
                  <input
                    value={form.tanggal}
                    onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                    type="date"
                    className="form-control"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Vendor</label>
                  <select
                    value={form.vendor}
                    onChange={(e) => setForm({ ...form, vendor: e.target.value })}
                    className="form-select"
                  >
                    <option value="" disabled>
                      -- Pilih Vendor --
                    </option>
                    {vendors.map((v) => (
                      <option key={v.id} value={v.nama}>
                        {v.nama}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label fw-semibold mb-0">
                    Daftar Barang ({form.items.length} Item)
                  </label>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={tambahBarisBarang}
                  >
                    <i className="bi bi-plus-lg me-1"></i>
                    Tambah Barang
                  </button>
                </div>

                <div className="table-responsive border rounded-3 p-2 bg-light">
                  <table className="table table-sm table-borderless align-middle mb-0">
                    <thead>
                      <tr className="text-secondary small">
                        <th style={{ minWidth: 200 }}>Nama Barang</th>
                        <th style={{ width: 95 }}>Qty</th>
                        <th style={{ minWidth: 150 }}>Harga per Barang</th>
                        <th style={{ minWidth: 150 }}>Subtotal</th>
                        <th style={{ width: 45 }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {form.items.map((barang, idx) => (
                        <tr key={idx}>
                          <td>
                            <input
                              value={barang.nama}
                              onChange={(e) => updateItem(idx, "nama", e.target.value)}
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Nama barang..."
                            />
                          </td>
                          <td>
                            <input
                              value={barang.qty}
                              onChange={(e) => updateItem(idx, "qty", e.target.value)}
                              onFocus={(e) => {
                                if (Number(e.target.value) === 0) e.target.select()
                              }}
                              type="number"
                              min="0"
                              className="form-control form-control-sm"
                            />
                          </td>
                          <td>
                            <input
                              value={barang.harga}
                              onChange={(e) => updateItem(idx, "harga", e.target.value)}
                              onFocus={(e) => {
                                if (Number(e.target.value) === 0) e.target.select()
                              }}
                              type="number"
                              min="0"
                              className="form-control form-control-sm"
                              placeholder="0"
                            />
                          </td>
                          <td>
                            <input
                              value={`Rp ${formatRupiah(
                                Number(barang.qty || 0) * Number(barang.harga || 0)
                              )}`}
                              type="text"
                              className="form-control form-control-sm bg-white fw-semibold"
                              readOnly
                            />
                          </td>
                          <td className="text-center">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              title="Hapus baris"
                              disabled={form.items.length === 1}
                              onClick={() => hapusBarisBarang(idx)}
                            >
                              <i className="bi bi-x-lg"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="row g-3 align-items-center mt-2 mb-4">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Status Pembayaran</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="form-select"
                  >
                    <option value="Belum Lunas">Belum Lunas</option>
                    <option value="Lunas">Lunas</option>
                  </select>
                </div>
                <div className="col-md-6 text-md-end">
                  <small className="text-secondary d-block">Total Keseluruhan</small>
                  <h4 className="fw-bold text-primary mb-0">Rp {formatRupiah(totalForm)}</h4>
                </div>
              </div>

              <div className="text-end">
                <button className="btn btn-secondary me-2" onClick={() => setShowForm(false)}>
                  Batal
                </button>
                <button className="btn btn-primary" onClick={simpanData}>
                  <i className="bi bi-save me-1"></i>
                  {modeEdit ? "Update Pembelian" : "Simpan Pembelian"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL DETAIL INVOICE */}
        {showDetail && detail && (
          <div className="modal-backdrop-custom">
            <div className="modal-box modal-lg-custom">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h4 className="fw-bold mb-0">Detail Invoice {detail.invoice}</h4>
                  <small className="text-secondary">
                    Tanggal: {formatTanggal(detail.tanggal)} | Vendor:{" "}
                    <strong>{detail.vendor}</strong>
                  </small>
                </div>
                <button className="btn-close" onClick={() => setShowDetail(false)}></button>
              </div>

              <div className="table-responsive mb-3">
                <table className="table table-bordered align-middle">
                  <thead className="table-light">
                    <tr>
                      <th width="50">No</th>
                      <th>Nama Barang</th>
                      <th width="80" className="text-center">
                        Qty
                      </th>
                      <th className="text-end">Harga Satuan</th>
                      <th className="text-end">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.items.map((it, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td>
                        <td>{it.nama}</td>
                        <td className="text-center">{it.qty}</td>
                        <td className="text-end">Rp {formatRupiah(it.harga)}</td>
                        <td className="text-end fw-semibold">Rp {formatRupiah(it.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th colSpan="4" className="text-end">
                        Total Invoice
                      </th>
                      <th className="text-end text-primary">Rp {formatRupiah(detail.total)}</th>
                    </tr>
                    <tr>
                      <th colSpan="4" className="text-end">
                        Sudah Dibayar
                      </th>
                      <th className="text-end text-success">Rp {formatRupiah(detail.dibayar)}</th>
                    </tr>
                    <tr>
                      <th colSpan="4" className="text-end">
                        Sisa Outstanding
                      </th>
                      <th className="text-end text-danger">
                        Rp {formatRupiah(detail.outstanding)}
                      </th>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="d-flex justify-content-between align-items-center">
                <div>
                  Status:
                  <span
                    className={`badge ms-1 ${
                      detail.status === "Lunas" ? "bg-success" : "bg-warning text-dark"
                    }`}
                  >
                    {detail.status}
                  </span>
                </div>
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
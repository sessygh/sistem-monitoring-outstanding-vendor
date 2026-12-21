import { useState, useMemo } from "react"
import Navbar from "../components/Navbar"
import { useHutangStore } from "../context/HutangContext"

export default function Hutang() {
  const { invoices, payments, setPayments, showAlert, showConfirm } = useHutangStore()

  const [keywordTagihan, setKeywordTagihan] = useState("")
  const [filterVendor, setFilterVendor] = useState("")
  const [filterStatusTagihan, setFilterStatusTagihan] = useState("Belum Lunas")

  const [keywordBayar, setKeywordBayar] = useState("")
  const [filterMetode, setFilterMetode] = useState("")

  const [showDetail, setShowDetail] = useState(false)
  const [detail, setDetail] = useState(null)

  const [showModalBayar, setShowModalBayar] = useState(false)
  const [modeEditBayar, setModeEditBayar] = useState(false)
  const [invoiceTerkunci, setInvoiceTerkunci] = useState(false)
  const [jumlahLamaEdit, setJumlahLamaEdit] = useState(0)

  const [formBayar, setFormBayar] = useState({
    id: null,
    invoice: "",
    vendor: "",
    tanggal: "",
    jumlah: "",
    metode: "Transfer",
    keterangan: ""
  })

  const invoiceBelumLunas = useMemo(
    () => invoices.filter((inv) => inv.outstanding > 0),
    [invoices]
  )
  const totalOutstanding = useMemo(
    () => invoices.reduce((sum, inv) => sum + inv.outstanding, 0),
    [invoices]
  )
  const totalTerbayar = useMemo(
    () => payments.reduce((sum, pay) => sum + Number(pay.jumlah || 0), 0),
    [payments]
  )
  const daftarVendor = useMemo(
    () => [...new Set(invoices.map((inv) => inv.vendor))],
    [invoices]
  )

  const tagihanTampil = useMemo(() => {
    return invoices.filter((item) => {
      const teks = keywordTagihan.toLowerCase()
      const cocokKeyword =
        !teks ||
        item.invoice.toLowerCase().includes(teks) ||
        item.vendor.toLowerCase().includes(teks) ||
        item.ringkasanBarang.toLowerCase().includes(teks)
      const cocokVendor = !filterVendor || item.vendor === filterVendor
      const cocokStatus = !filterStatusTagihan || item.status === filterStatusTagihan
      return cocokKeyword && cocokVendor && cocokStatus
    })
  }, [invoices, keywordTagihan, filterVendor, filterStatusTagihan])

  const pembayaranTampil = useMemo(() => {
    return [...payments]
      .sort((a, b) => b.id - a.id)
      .filter((pay) => {
        const teks = keywordBayar.toLowerCase()
        const cocokKeyword =
          !teks ||
          pay.invoice.toLowerCase().includes(teks) ||
          pay.vendor.toLowerCase().includes(teks)
        const cocokMetode = !filterMetode || pay.metode === filterMetode
        return cocokKeyword && cocokMetode
      })
  }, [payments, keywordBayar, filterMetode])

  const opsiInvoiceBayar = useMemo(() => {
    if (modeEditBayar || invoiceTerkunci) {
      return invoices.filter((inv) => inv.invoice === formBayar.invoice)
    }
    return invoiceBelumLunas
  }, [modeEditBayar, invoiceTerkunci, invoices, invoiceBelumLunas, formBayar.invoice])

  const invoiceTerpilih = useMemo(
    () => invoices.find((inv) => inv.invoice === formBayar.invoice) || null,
    [invoices, formBayar.invoice]
  )

  const maksimalBayar = useMemo(() => {
    if (!invoiceTerpilih) return 0
    return modeEditBayar
      ? invoiceTerpilih.outstanding + jumlahLamaEdit
      : invoiceTerpilih.outstanding
  }, [invoiceTerpilih, modeEditBayar, jumlahLamaEdit])

  const nominalInputBayar = Number(formBayar.jumlah || 0)
  const melebihiMaksimal = nominalInputBayar > maksimalBayar

  const formatRupiah = (val) => Number(val || 0).toLocaleString("id-ID")
  const formatTanggal = (tgl) =>
    tgl
      ? new Date(tgl).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric"
        })
      : "-"

  function bukaModalBayar(item = null) {
    setModeEditBayar(false)
    setJumlahLamaEdit(0)

    if (item) {
      // Dibuka dari tombol Bayar pada baris tagihan -> nomor invoice dikunci
      setInvoiceTerkunci(true)
      setFormBayar({
        id: null,
        invoice: item.invoice,
        vendor: item.vendor,
        tanggal: new Date().toISOString().substring(0, 10),
        jumlah: String(item.outstanding),
        metode: "Transfer",
        keterangan: ""
      })
      setShowModalBayar(true)
      return
    }

    // Dibuka dari tombol Input Pembayaran kanan atas -> bebas pilih invoice
    const target = invoiceBelumLunas[0]
    if (!target) {
      showAlert("Semua invoice sudah lunas.", "info")
      return
    }
    setInvoiceTerkunci(false)
    setFormBayar({
      id: null,
      invoice: target.invoice,
      vendor: target.vendor,
      tanggal: new Date().toISOString().substring(0, 10),
      jumlah: String(target.outstanding),
      metode: "Transfer",
      keterangan: ""
    })
    setShowModalBayar(true)
  }

  function onPilihInvoice(invoiceKode) {
    const inv = invoices.find((i) => i.invoice === invoiceKode)
    setFormBayar((prev) => ({
      ...prev,
      invoice: invoiceKode,
      vendor: inv ? inv.vendor : "",
      jumlah: inv ? String(inv.outstanding) : "0"
    }))
  }

  function editPembayaran(pay) {
    setModeEditBayar(true)
    setInvoiceTerkunci(true)
    setJumlahLamaEdit(Number(pay.jumlah || 0))
    setFormBayar({ ...pay, jumlah: String(pay.jumlah) })
    setShowModalBayar(true)
  }

  function simpanPembayaran() {
    const nominal = Number(formBayar.jumlah || 0)
    if (!formBayar.invoice || !formBayar.tanggal) {
      showAlert("Nomor invoice dan tanggal pembayaran wajib diisi.", "warning")
      return
    }
    if (!nominal || nominal <= 0) {
      showAlert("Jumlah pembayaran harus lebih dari 0.", "warning")
      return
    }
    if (nominal > maksimalBayar) {
      showAlert(
        `Jumlah pembayaran melebihi maksimal tagihan (Rp ${formatRupiah(maksimalBayar)}).`,
        "warning"
      )
      return
    }

    if (modeEditBayar) {
      setPayments((prev) =>
        prev.map((p) => (p.id === formBayar.id ? { ...formBayar, jumlah: nominal } : p))
      )
      showAlert("Data pembayaran berhasil diperbarui.", "success")
    } else {
      const idBaru = payments.length ? Math.max(...payments.map((p) => Number(p.id))) + 1 : 1
      setPayments((prev) => [
        ...prev,
        {
          id: idBaru,
          tanggal: formBayar.tanggal,
          invoice: formBayar.invoice,
          vendor: invoiceTerpilih ? invoiceTerpilih.vendor : formBayar.vendor,
          jumlah: nominal,
          metode: formBayar.metode,
          keterangan: formBayar.keterangan
        }
      ])
      showAlert("Pembayaran berhasil disimpan.", "success")
    }
    setShowModalBayar(false)
  }

  function hapusPembayaran(id) {
    showConfirm(
      "Hapus riwayat pembayaran ini? Sisa outstanding invoice akan bertambah kembali.",
      () => {
        setPayments((prev) => prev.filter((p) => p.id !== id))
        showAlert("Riwayat pembayaran berhasil dihapus.", "success")
      },
      "Hapus Riwayat Pembayaran",
      "danger"
    )
  }

  return (
    <>
      <Navbar />
      <div className="container-fluid py-3">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold mb-1">Outstanding</h3>
            <small className="text-secondary">
              Kelola tagihan vendor dan transaksi pembayaran invoice
            </small>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => bukaModalBayar()}
            disabled={invoiceBelumLunas.length === 0}
          >
            <i className="bi bi-plus-circle me-2"></i>
            Input Pembayaran
          </button>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body">
                <small className="text-secondary">Total Sisa Outstanding</small>
                <h4 className="fw-bold text-danger mt-2 mb-0">
                  Rp {formatRupiah(totalOutstanding)}
                </h4>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body">
                <small className="text-secondary">Invoice Belum Lunas</small>
                <h4 className="fw-bold mt-2 mb-0">{invoiceBelumLunas.length} Invoice</h4>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body">
                <small className="text-secondary">Total Sudah Dibayar</small>
                <h4 className="fw-bold text-success mt-2 mb-0">
                  Rp {formatRupiah(totalTerbayar)}
                </h4>
              </div>
            </div>
          </div>
        </div>

        {/* BAGIAN 1: DAFTAR TAGIHAN INVOICE */}
        <div className="card border-0 shadow-sm rounded-4 mb-4">
          <div className="card-body">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h5 className="fw-bold mb-0">
                <i className="bi bi-receipt-cutoff me-2 text-primary"></i>
                Daftar Tagihan Invoice
              </h5>

              <div className="d-flex flex-wrap gap-2">
                <input
                  value={keywordTagihan}
                  onChange={(e) => setKeywordTagihan(e.target.value)}
                  type="text"
                  className="form-control form-control-sm"
                  style={{ width: 220 }}
                  placeholder="Cari invoice / vendor..."
                />
                <select
                  value={filterVendor}
                  onChange={(e) => setFilterVendor(e.target.value)}
                  className="form-select form-select-sm"
                  style={{ width: 190 }}
                >
                  <option value="">Semua Vendor</option>
                  {daftarVendor.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                <select
                  value={filterStatusTagihan}
                  onChange={(e) => setFilterStatusTagihan(e.target.value)}
                  className="form-select form-select-sm"
                  style={{ width: 160 }}
                >
                  <option value="Belum Lunas">Belum Lunas</option>
                  <option value="">Semua Status</option>
                  <option value="Lunas">Lunas</option>
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>No</th>
                    <th>No Invoice</th>
                    <th>Tanggal</th>
                    <th>Vendor</th>
                    <th>Barang</th>
                    <th>Total Invoice</th>
                    <th>Dibayar</th>
                    <th>Sisa Outstanding</th>
                    <th>Status</th>
                    <th width="130">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {tagihanTampil.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td className="fw-semibold text-primary">{item.invoice}</td>
                      <td>{formatTanggal(item.tanggal)}</td>
                      <td>{item.vendor}</td>
                      <td>{item.ringkasanBarang}</td>
                      <td>Rp {formatRupiah(item.total)}</td>
                      <td className="text-success">Rp {formatRupiah(item.dibayar)}</td>
                      <td className="fw-bold text-danger">Rp {formatRupiah(item.outstanding)}</td>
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
                          title="Lihat Rincian"
                          onClick={() => {
                            setDetail({ ...item })
                            setShowDetail(true)
                          }}
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        {item.outstanding > 0 && (
                          <button
                            className="btn btn-success btn-sm"
                            title="Bayar Tagihan"
                            onClick={() => bukaModalBayar(item)}
                          >
                            <i className="bi bi-cash me-1"></i>
                            Bayar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {tagihanTampil.length === 0 && (
                    <tr>
                      <td colSpan="10" className="text-center py-4 text-secondary">
                        Tidak ada data tagihan sesuai filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* BAGIAN 2: RIWAYAT PEMBAYARAN */}
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h5 className="fw-bold mb-0">
                <i className="bi bi-clock-history me-2 text-success"></i>
                Riwayat Pembayaran
              </h5>

              <div className="d-flex flex-wrap gap-2">
                <input
                  value={keywordBayar}
                  onChange={(e) => setKeywordBayar(e.target.value)}
                  type="text"
                  className="form-control form-control-sm"
                  style={{ width: 220 }}
                  placeholder="Cari invoice / vendor..."
                />
                <select
                  value={filterMetode}
                  onChange={(e) => setFilterMetode(e.target.value)}
                  className="form-select form-select-sm"
                  style={{ width: 160 }}
                >
                  <option value="">Semua Metode</option>
                  <option value="Transfer">Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="Giro">Giro</option>
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>No</th>
                    <th>Tanggal Bayar</th>
                    <th>No Invoice</th>
                    <th>Vendor</th>
                    <th>Jumlah Bayar</th>
                    <th>Metode</th>
                    <th>Keterangan</th>
                    <th width="120">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {pembayaranTampil.map((pay, index) => (
                    <tr key={pay.id}>
                      <td>{index + 1}</td>
                      <td>{formatTanggal(pay.tanggal)}</td>
                      <td className="fw-semibold">{pay.invoice}</td>
                      <td>{pay.vendor}</td>
                      <td className="fw-semibold text-success">Rp {formatRupiah(pay.jumlah)}</td>
                      <td>
                        <span className="badge bg-primary">{pay.metode}</span>
                      </td>
                      <td>{pay.keterangan || "-"}</td>
                      <td>
                        <button
                          className="btn btn-warning btn-sm me-1"
                          title="Edit Pembayaran"
                          onClick={() => editPembayaran(pay)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          title="Hapus Pembayaran"
                          onClick={() => hapusPembayaran(pay.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {pembayaranTampil.length === 0 && (
                    <tr>
                      <td colSpan="8" className="text-center py-4 text-secondary">
                        Belum ada riwayat pembayaran.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* MODAL INPUT / EDIT PEMBAYARAN */}
        {showModalBayar && (
          <div className="modal-backdrop-custom">
            <div className="modal-box">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="fw-bold mb-0">
                  {modeEditBayar ? "Edit Pembayaran" : "Input Pembayaran"}
                </h4>
                <button className="btn-close" onClick={() => setShowModalBayar(false)}></button>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Nomor Invoice
                  {invoiceTerkunci && (
                    <span className="badge bg-secondary ms-2 fw-normal">Terkunci sesuai tagihan</span>
                  )}
                </label>
                {invoiceTerkunci || modeEditBayar ? (
                  <input
                    type="text"
                    className="form-control bg-light fw-semibold"
                    value={`${formBayar.invoice} - ${formBayar.vendor}`}
                    readOnly
                    disabled
                  />
                ) : (
                  <select
                    value={formBayar.invoice}
                    onChange={(e) => onPilihInvoice(e.target.value)}
                    className="form-select"
                  >
                    <option value="" disabled>
                      -- Pilih Invoice Belum Lunas --
                    </option>
                    {opsiInvoiceBayar.map((inv) => (
                      <option key={inv.id} value={inv.invoice}>
                        {inv.invoice} - {inv.vendor} (Sisa: Rp {formatRupiah(inv.outstanding)})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {invoiceTerpilih && (
                <div className="alert alert-info py-2">
                  <div className="d-flex justify-content-between">
                    <span>
                      Vendor: <strong>{invoiceTerpilih.vendor}</strong>
                    </span>
                    <span>
                      Sisa Tagihan:{" "}
                      <strong className="text-danger">Rp {formatRupiah(maksimalBayar)}</strong>
                    </span>
                  </div>
                </div>
              )}

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Tanggal Pembayaran</label>
                  <input
                    value={formBayar.tanggal}
                    onChange={(e) => setFormBayar({ ...formBayar, tanggal: e.target.value })}
                    type="date"
                    className="form-control"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Metode Pembayaran</label>
                  <select
                    value={formBayar.metode}
                    onChange={(e) => setFormBayar({ ...formBayar, metode: e.target.value })}
                    className="form-select"
                  >
                    <option value="Transfer">Transfer</option>
                    <option value="Cash">Cash</option>
                    <option value="Giro">Giro</option>
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Jumlah Pembayaran (Rp)</label>
                <input
                  value={formBayar.jumlah}
                  onChange={(e) => setFormBayar({ ...formBayar, jumlah: e.target.value })}
                  onFocus={(e) => {
                    if (Number(e.target.value) === 0) e.target.select()
                  }}
                  type="number"
                  min="0"
                  className={`form-control ${melebihiMaksimal ? "is-invalid" : ""}`}
                />
                <small className="text-secondary d-block mt-1">
                  Maksimal pembayaran: <strong>Rp {formatRupiah(maksimalBayar)}</strong>
                </small>

                {melebihiMaksimal && (
                  <div className="alert alert-danger py-2 px-3 mt-2 mb-0 small d-flex align-items-center gap-2">
                    <i className="bi bi-exclamation-triangle-fill"></i>
                    <span>
                      Nominal melebihi maksimal pembayaran sebesar{" "}
                      <strong>Rp {formatRupiah(nominalInputBayar - maksimalBayar)}</strong>!
                    </span>
                  </div>
                )}
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">Keterangan</label>
                <textarea
                  value={formBayar.keterangan}
                  onChange={(e) => setFormBayar({ ...formBayar, keterangan: e.target.value })}
                  className="form-control"
                  rows="2"
                  placeholder="Contoh: Cicilan tahap 1 / Pelunasan invoice"
                />
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-secondary" onClick={() => setShowModalBayar(false)}>
                  Batal
                </button>
                <button
                  className="btn btn-success"
                  onClick={simpanPembayaran}
                  disabled={melebihiMaksimal || nominalInputBayar <= 0}
                >
                  <i className="bi bi-save me-1"></i>
                  {modeEditBayar ? "Update Pembayaran" : "Simpan Pembayaran"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL DETAIL TAGIHAN */}
        {showDetail && detail && (
          <div className="modal-backdrop-custom">
            <div className="modal-box">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="fw-bold mb-0">Detail Tagihan {detail.invoice}</h4>
                <button className="btn-close" onClick={() => setShowDetail(false)}></button>
              </div>
              <table className="table table-bordered">
                <tbody>
                  <tr>
                    <th width="170">Vendor</th>
                    <td>{detail.vendor}</td>
                  </tr>
                  <tr>
                    <th>Tanggal Invoice</th>
                    <td>{formatTanggal(detail.tanggal)}</td>
                  </tr>
                  <tr>
                    <th>Rincian Barang</th>
                    <td>
                      <ul className="mb-0 ps-3">
                        {detail.items.map((it, idx) => (
                          <li key={idx}>
                            {it.nama} ({it.qty} x Rp {formatRupiah(it.harga)})
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                  <tr>
                    <th>Total Invoice</th>
                    <td>Rp {formatRupiah(detail.total)}</td>
                  </tr>
                  <tr>
                    <th>Sudah Dibayar</th>
                    <td className="text-success">Rp {formatRupiah(detail.dibayar)}</td>
                  </tr>
                  <tr>
                    <th>Sisa Outstanding</th>
                    <td className="text-danger fw-bold">Rp {formatRupiah(detail.outstanding)}</td>
                  </tr>
                  <tr>
                    <th>Status</th>
                    <td>
                      <span
                        className={`badge ${
                          detail.status === "Lunas" ? "bg-success" : "bg-warning text-dark"
                        }`}
                      >
                        {detail.status}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="text-end">
                {detail.outstanding > 0 && (
                  <button
                    className="btn btn-success me-2"
                    onClick={() => {
                      setShowDetail(false)
                      bukaModalBayar(detail)
                    }}
                  >
                    <i className="bi bi-cash me-1"></i>
                    Bayar Sekarang
                  </button>
                )}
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
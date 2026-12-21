import { createContext, useContext, useState, useEffect, useMemo } from "react"

const defaultVendors = [
  { id: 1, nama: "PT Arjuna Petrogas Indonesia", telepon: "08123456789", alamat: "Palembang" },
  { id: 2, nama: "Multi Cat", telepon: "08234567890", alamat: "Palembang" },
  { id: 3, nama: "Era Baru", telepon: "08345678901", alamat: "Palembang" },
  { id: 4, nama: "Sumber Hydraulic", telepon: "08456789012", alamat: "Palembang" }
]

const defaultRigs = [
  { id: 1, nama: "ARJ-06", kode: "ARJ-06", lokasi: "Palembang", status: "Aktif" },
  { id: 2, nama: "ARJ-07", kode: "ARJ-07", lokasi: "Palembang", status: "Aktif" },
  { id: 3, nama: "ARJ-09", kode: "ARJ-09", lokasi: "Palembang", status: "Aktif" },
  { id: 4, nama: "ARJ-12", kode: "ARJ-12", lokasi: "Palembang", status: "Aktif" }
]

const defaultCategories = [
  { id: 1, nama: "Filter", keterangan: "Oil filter, fuel filter dan hydraulic filter" },
  { id: 2, nama: "Hydraulic", keterangan: "Komponen hydraulic" },
  { id: 3, nama: "Spare Part", keterangan: "Spare part kendaraan dan mesin" },
  { id: 4, nama: "Tools", keterangan: "Peralatan kerja" }
]

const defaultInvoices = [
  {
    id: 1,
    invoice: "INV-001",
    tanggal: "2026-08-05",
    vendor: "PT Arjuna Petrogas Indonesia",
    items: [{ nama: "Oil Filter CAT", qty: 5, harga: 900000, subtotal: 4500000 }],
    total: 4500000
  },
  {
    id: 2,
    invoice: "INV-002",
    tanggal: "2026-08-07",
    vendor: "Multi Cat",
    items: [{ nama: "Fuel Filter", qty: 10, harga: 680000, subtotal: 6800000 }],
    total: 6800000
  },
  {
    id: 3,
    invoice: "INV-003",
    tanggal: "2026-08-08",
    vendor: "Era Baru",
    items: [{ nama: "Hydraulic Filter", qty: 4, harga: 800000, subtotal: 3200000 }],
    total: 3200000
  }
]

const defaultPayments = [
  {
    id: 1,
    tanggal: "2026-08-10",
    invoice: "INV-001",
    vendor: "PT Arjuna Petrogas Indonesia",
    jumlah: 1500000,
    metode: "Transfer",
    keterangan: "Pembayaran sebagian (cicilan 1)"
  },
  {
    id: 2,
    tanggal: "2026-08-12",
    invoice: "INV-002",
    vendor: "Multi Cat",
    jumlah: 6800000,
    metode: "Transfer",
    keterangan: "Pembayaran lunas"
  }
]

function loadStorage(key, fallback) {
  const raw = localStorage.getItem(key)
  if (raw) {
    try {
      return JSON.parse(raw)
    } catch {
      return fallback
    }
  }
  localStorage.setItem(key, JSON.stringify(fallback))
  return fallback
}

const HutangContext = createContext(null)

export function HutangProvider({ children }) {
  const [vendors, setVendors] = useState(() => loadStorage("dataVendor", defaultVendors))
  const [rigs, setRigs] = useState(() => loadStorage("dataRig", defaultRigs))
  const [categories, setCategories] = useState(() => loadStorage("dataKategori", defaultCategories))
  const [rawInvoices, setRawInvoices] = useState(() => loadStorage("dataPembelian", defaultInvoices))
  const [payments, setPayments] = useState(() => loadStorage("dataPembayaran", defaultPayments))

  // State untuk popup notifikasi & konfirmasi tengah layar
  const [dialog, setDialog] = useState(null)

  function showAlert(message, type = "success", title = "") {
    const defaultTitles = {
      success: "Berhasil",
      warning: "Perhatian",
      danger: "Peringatan",
      info: "Informasi"
    }
    setDialog({
      mode: "alert",
      type,
      title: title || defaultTitles[type] || "Informasi",
      message
    })
  }

  function showConfirm(message, onConfirm, title = "Konfirmasi", type = "warning") {
    setDialog({
      mode: "confirm",
      type,
      title,
      message,
      onConfirm
    })
  }

  function closeDialog() {
    setDialog(null)
  }

  function handleConfirmYes() {
    const callback = dialog?.onConfirm
    setDialog(null)
    if (typeof callback === "function") {
      callback()
    }
  }

  useEffect(() => {
    localStorage.setItem("dataVendor", JSON.stringify(vendors))
  }, [vendors])

  useEffect(() => {
    localStorage.setItem("dataRig", JSON.stringify(rigs))
  }, [rigs])

  useEffect(() => {
    localStorage.setItem("dataKategori", JSON.stringify(categories))
  }, [categories])

  useEffect(() => {
    localStorage.setItem("dataPembelian", JSON.stringify(rawInvoices))
  }, [rawInvoices])

  useEffect(() => {
    localStorage.setItem("dataPembayaran", JSON.stringify(payments))
  }, [payments])

  const invoices = useMemo(() => {
    return rawInvoices.map((inv) => {
      const items =
        Array.isArray(inv.items) && inv.items.length > 0
          ? inv.items.map((it) => ({
              nama: it.nama || "-",
              qty: Number(it.qty || 0),
              harga: Number(it.harga || 0),
              subtotal: Number(it.qty || 0) * Number(it.harga || 0)
            }))
          : [
              {
                nama: inv.barang || "-",
                qty: Number(inv.qty || 1),
                harga: Number(inv.qty || 1) > 0 ? Number(inv.total || 0) / Number(inv.qty || 1) : 0,
                subtotal: Number(inv.total || 0)
              }
            ]

      const total = items.reduce((sum, it) => sum + it.subtotal, 0)
      const ringkasanBarang =
        items.length === 1 ? items[0].nama : `${items[0].nama} (+${items.length - 1} barang lainnya)`

      const totalDibayar = payments
        .filter((p) => p.invoice === inv.invoice)
        .reduce((sum, p) => sum + Number(p.jumlah || 0), 0)

      const outstanding = Math.max(0, total - totalDibayar)
      const status = outstanding === 0 && total > 0 ? "Lunas" : "Belum Lunas"

      return {
        ...inv,
        items,
        ringkasanBarang,
        total,
        dibayar: totalDibayar,
        outstanding,
        status
      }
    })
  }, [rawInvoices, payments])

  const vendorSummary = useMemo(() => {
    const map = new Map()
    invoices.forEach((inv) => {
      const nama = inv.vendor || "Tanpa Vendor"
      if (!map.has(nama)) {
        map.set(nama, {
          vendor: nama,
          jumlahInvoice: 0,
          invoiceLunas: 0,
          invoiceBelumLunas: 0,
          totalInvoice: 0,
          totalPembayaran: 0,
          outstanding: 0
        })
      }
      const row = map.get(nama)
      row.jumlahInvoice += 1
      if (inv.outstanding > 0) {
        row.invoiceBelumLunas += 1
      } else {
        row.invoiceLunas += 1
      }
      row.totalInvoice += Number(inv.total || 0)
      row.totalPembayaran += Number(inv.dibayar || 0)
      row.outstanding += Number(inv.outstanding || 0)
    })
    return Array.from(map.values())
  }, [invoices])

  const dialogIcons = {
    success: "bi-check-circle-fill",
    warning: "bi-exclamation-triangle-fill",
    danger: "bi-trash3-fill",
    info: "bi-info-circle-fill"
  }

  return (
    <HutangContext.Provider
      value={{
        vendors,
        setVendors,
        rigs,
        setRigs,
        categories,
        setCategories,
        rawInvoices,
        setRawInvoices,
        invoices,
        payments,
        setPayments,
        vendorSummary,
        showAlert,
        showConfirm
      }}
    >
      {children}

      {/* POPUP NOTIFIKASI & KONFIRMASI TENGAH LAYAR */}
      {dialog && (
        <div
          className="system-dialog-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget && dialog.mode === "alert") closeDialog()
          }}
        >
          <div className="system-dialog-card">
            <div className={`system-dialog-icon ${dialog.type}`}>
              <i className={`bi ${dialogIcons[dialog.type] || "bi-info-circle-fill"}`}></i>
            </div>

            <h5 className="fw-bold mb-2">{dialog.title}</h5>
            <p className="text-secondary mb-4" style={{ fontSize: 14.5, lineHeight: 1.5 }}>
              {dialog.message}
            </p>

            {dialog.mode === "alert" ? (
              <button className="btn btn-primary px-4 fw-semibold" onClick={closeDialog} autoFocus>
                OK
              </button>
            ) : (
              <div className="d-flex justify-content-center gap-2">
                <button className="btn btn-light border px-4" onClick={closeDialog}>
                  Batal
                </button>
                <button
                  className={`btn ${
                    dialog.type === "danger" ? "btn-danger" : "btn-primary"
                  } px-4 fw-semibold`}
                  onClick={handleConfirmYes}
                  autoFocus
                >
                  Hapus
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </HutangContext.Provider>
  )
}

export function useHutangStore() {
  return useContext(HutangContext)
}
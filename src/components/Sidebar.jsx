import { NavLink } from "react-router-dom"

export default function Sidebar({ collapsed, onToggle }) {
  const navClass = ({ isActive }) => `menu-item ${isActive ? "active" : ""}`

  return (
    <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="logo">
        <div className="logo-brand">
          <div className="logo-icon">
            <i className="bi bi-wallet2"></i>
          </div>
          {!collapsed && (
            <div className="logo-text">
              <div className="logo-title">Outstanding</div>
              <div className="logo-title">Vendor</div>
              {/* <small><b>Vendor</b></small> */}
            </div>
          )}
        </div>

        <button
          type="button"
          className="sidebar-toggle-btn"
          onClick={onToggle}
          title={collapsed ? "Perbesar Sidebar" : "Kecilkan Sidebar"}
        >
          <i className={`bi ${collapsed ? "bi-chevron-right" : "bi-chevron-left"}`}></i>
        </button>
      </div>

      <div className="menu-section">
        <NavLink to="/" end className={navClass} title="Dashboard">
          <i className="bi bi-grid"></i>
          {!collapsed && <span>Dashboard</span>}
        </NavLink>
      </div>

      {collapsed ? (
        <div className="menu-divider-collapsed"></div>
      ) : (
        <div className="menu-title">MASTER DATA</div>
      )}
      <NavLink to="/vendor" className={navClass} title="Vendor">
        <i className="bi bi-building"></i>
        {!collapsed && <span>Vendor</span>}
      </NavLink>
      <NavLink to="/rig" className={navClass} title="Rig / Unit">
        <i className="bi bi-truck"></i>
        {!collapsed && <span>Rig / Unit</span>}
      </NavLink>
      <NavLink to="/kategori" className={navClass} title="Kategori Barang">
        <i className="bi bi-box-seam"></i>
        {!collapsed && <span>Kategori Barang</span>}
      </NavLink>

      {collapsed ? (
        <div className="menu-divider-collapsed"></div>
      ) : (
        <div className="menu-title">TRANSAKSI HUTANG</div>
      )}
      <NavLink to="/pembelian" className={navClass} title="Pembelian">
        <i className="bi bi-cart"></i>
        {!collapsed && <span>Pembelian</span>}
      </NavLink>
      <NavLink to="/outstanding" className={navClass} title="Outstanding">
        <i className="bi bi-credit-card"></i>
        {!collapsed && <span>Outstanding</span>}
      </NavLink>

      {collapsed ? (
        <div className="menu-divider-collapsed"></div>
      ) : (
        <div className="menu-title">LAPORAN</div>
      )}
      <NavLink to="/laporan" className={navClass} title="Laporan">
        <i className="bi bi-file-earmark-bar-graph"></i>
        {!collapsed && <span>Laporan</span>}
      </NavLink>

      {collapsed ? (
        <div className="menu-divider-collapsed"></div>
      ) : (
        <div className="menu-title">SISTEM</div>
      )}
      <NavLink to="/user" className={navClass} title="User">
        <i className="bi bi-people"></i>
        {!collapsed && <span>User</span>}
      </NavLink>
      <NavLink to="/pengaturan" className={navClass} title="Pengaturan">
        <i className="bi bi-gear"></i>
        {!collapsed && <span>Pengaturan</span>}
      </NavLink>
    </div>
  )
}
export default function StatCard({ title, value, subtitle, icon, color, onClick }) {
  return (
    <div
      className={`card-stat ${onClick ? "clickable" : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault()
          onClick()
        }
      }}
      title={onClick ? "" : undefined}
    >
      <div className="icon" style={{ background: color }}>
        <i className={icon}></i>
      </div>
      <div className="card-stat-content">
        <small>{title}</small>
        <h3 title={value}>{value}</h3>
        <span>
          {subtitle}
          {onClick}
        </span>
      </div>
    </div>
  )
}
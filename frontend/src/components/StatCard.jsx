export default function StatCard({ label, value, hint, accent = 'green' }) {
  return (
    <article className={`card stat-card stat-card--${accent}`}>
      <p className="stat-card__label">{label}</p>
      <strong className="stat-card__value">{value}</strong>
      {hint && <span className="stat-card__hint">{hint}</span>}
    </article>
  )
}

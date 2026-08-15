export default function PageHeader({ eyebrow, title, subtitle, action }) {
  return (
    <header className="hero-nav">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {subtitle && <p className="subtitle">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}

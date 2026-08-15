export default function AttendanceRing({ percentage }) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className="attendance-ring" aria-label={`Attendance ${percentage}%`}>
      <svg viewBox="0 0 128 128" role="img">
        <circle className="attendance-ring__track" cx="64" cy="64" r={radius} />
        <circle
          className="attendance-ring__progress"
          cx="64"
          cy="64"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="attendance-ring__label">
        <strong>{percentage}%</strong>
        <span>Attendance</span>
      </div>
    </div>
  )
}

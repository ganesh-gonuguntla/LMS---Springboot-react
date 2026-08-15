import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import {
  calculateAttendancePercentage,
  formatStatusLabel,
  getDateStatus,
} from '../utils/attendance'

export default function TeacherDashboard() {
  const {
    logout,
    students,
    sortedStudents,
    assignments,
    completedRecentCount,
    markAttendance,
    message,
    simulatedDate,
    setSimulatedDate,
    simulatedTime,
    setSimulatedTime,
    selectedDate,
    setSelectedDate,
    autoMarkedDates,
    triggerNineAmUpdate,
  } = useApp()

  const [showStudentList, setShowStudentList] = useState(false)

  // Auto-trigger 9:00 AM updates if time advances past 9:00 AM on simulated date
  useEffect(() => {
    if (simulatedTime >= '09:00' && !autoMarkedDates.includes(simulatedDate)) {
      triggerNineAmUpdate(simulatedDate)
    }
  }, [simulatedTime, simulatedDate, autoMarkedDates, triggerNineAmUpdate])

  // Count marked students for the currently selected date
  const markedSelectedCount = students.filter((student) =>
    getDateStatus(student.attendanceLog, selectedDate)
  ).length

  // Beautiful human readable label for the selected date
  const dateLabel = new Date(selectedDate + 'T00:00:00').toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <div className="shell portal-shell">
      <PageHeader
        eyebrow="Teacher portal"
        title="Classroom dashboard"
        subtitle="Track assignment completion, mark daily attendance, and review enrolled students."
        action={
          <button className="ghost-button logout-button" onClick={logout}>
            <LogoutIcon />
            Logout
          </button>
        }
      />

      {message && <p className="message banner-message">{message}</p>}

      {/* Simulator Control Widget */}
      <section className="card panel simulation-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">System Simulator</p>
            <h3>Mock Time & Date controls</h3>
          </div>
          <span className="schedule-badge">Daily update runs at 9:00 AM</span>
        </div>
        <p className="subtitle">
          Use the inputs below to simulate time passing. When the clock hits or passes 9:00 AM, any unmarked student is automatically marked as <strong>Absent</strong>.
        </p>
        <div className="simulation-grid">
          <label>
            Simulated System Date
            <input
              type="date"
              value={simulatedDate}
              onChange={(e) => {
                setSimulatedDate(e.target.value)
                setSelectedDate(e.target.value) // Conveniently switch sheet view to new simulated date
              }}
              className="simulator-input"
            />
          </label>
          <label>
            Simulated System Time (24h clock)
            <input
              type="time"
              value={simulatedTime}
              onChange={(e) => setSimulatedTime(e.target.value)}
              className="simulator-input"
            />
          </label>
          <div className="simulation-status">
            <strong>Simulation Status:</strong>
            <p>
              Current: {simulatedDate} @ {simulatedTime}{' '}
              {simulatedTime >= '09:00' ? (
                <span className="status-dot status-dot--green">9 AM Rule Active</span>
              ) : (
                <span className="status-dot status-dot--brown">Before 9 AM (Manual Entry)</span>
              )}
            </p>
            <div className="simulation-actions-row">
              <button
                type="button"
                className="pill-button"
                onClick={() => triggerNineAmUpdate(simulatedDate)}
                disabled={simulatedTime < '09:00'}
              >
                Simulate 9:00 AM Trigger
              </button>
              {autoMarkedDates.includes(simulatedDate) ? (
                <span className="success-text">✓ Auto-filled unmarked as Absent</span>
              ) : (
                <span className="warning-text">⚠ Awaiting 9:00 AM auto-fill</span>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard label="Enrolled students" value={students.length} hint="Active in this class" />
        <StatCard
          label="Completed recent assignment"
          value={completedRecentCount}
          hint={`Out of ${students.length} students`}
          accent="brown"
        />
        <StatCard
          label={`Marked on ${selectedDate}`}
          value={`${markedSelectedCount}/${students.length}`}
          hint="Edit records at any time"
          accent="green"
        />
      </section>

      <section className="card panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Attendance Sheet</p>
            <h3>{dateLabel}</h3>
          </div>
          <div className="sheet-date-selector">
            <label>
              View/Edit Date:{' '}
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="sheet-date-input"
              />
            </label>
          </div>
        </div>
        <p className="subtitle">
          Manage attendance. You can modify records for this date at any time. Changes update overall metrics instantly.
        </p>

        <div className="attendance-table">
          <div className="attendance-table__head">
            <span>Student</span>
            <span>Overall %</span>
            <span>Status</span>
            <span>Action / Edit</span>
          </div>
          {students.map((student) => {
            const status = getDateStatus(student.attendanceLog, selectedDate)
            const percentage = calculateAttendancePercentage(student.attendanceLog)

            return (
              <div className="attendance-table__row" key={student.id}>
                <div className="student-cell">
                  <span className="avatar">{student.name.charAt(0)}</span>
                  <div>
                    <strong>{student.name}</strong>
                    <p className="subtitle">ID #{student.id}</p>
                  </div>
                </div>
                <span className={`percentage-pill percentage-pill--${percentage >= 75 ? 'good' : 'warn'}`}>
                  {percentage}%
                </span>
                <span className={`status-chip status-chip--${status || 'none'}`}>
                  {formatStatusLabel(status)}
                </span>
                <select
                  className="attendance-select"
                  value={status || ''}
                  onChange={(event) => markAttendance(student.id, event.target.value, selectedDate)}
                >
                  <option value="" disabled>
                    Choose status
                  </option>
                  <option value="present">Present</option>
                  <option value="late">Late</option>
                  <option value="absent">Absent</option>
                </select>
              </div>
            )
          })}
        </div>
      </section>

      <section className="card panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Student roster</p>
            <h3>Enrolled students by attendance</h3>
          </div>
          <button className="pill-button" onClick={() => setShowStudentList((prev) => !prev)}>
            {showStudentList ? 'Hide list' : 'View enrolled students'}
          </button>
        </div>
        <p className="subtitle">
          Students are sorted in ascending order of overall attendance (lowest attendance percentage first).
        </p>

        {showStudentList && (
          <div className="student-list">
            {sortedStudents.map((student, index) => (
              <div className="student-row" key={student.id}>
                <div className="student-cell">
                  <span className="rank-badge">{index + 1}</span>
                  <div>
                    <strong>{student.name}</strong>
                    <p className="subtitle">
                      Recent assignment: {student.completedRecent ? 'Completed' : 'Pending'}
                    </p>
                  </div>
                </div>
                <div className="student-row__meta">
                  <span className="percentage-pill">
                    {calculateAttendancePercentage(student.attendanceLog)}% Overall
                  </span>
                  <span className={`status-chip status-chip--${getDateStatus(student.attendanceLog, selectedDate) || 'none'}`}>
                    Today: {formatStatusLabel(getDateStatus(student.attendanceLog, selectedDate))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Assignments</p>
            <h3>Recent assignment activity</h3>
          </div>
        </div>
        <div className="assignment-list">
          {assignments.map((assignment) => (
            <div className="assignment-chip" key={assignment.id}>
              <div>
                <strong>{assignment.title}</strong>
                <p className="subtitle">Due {assignment.dueDate} • Type: {assignment.type}</p>
              </div>
              <span className={`badge badge--${assignment.status}`}>{assignment.status}</span>
            </div>
          ))}
        </div>
      </section>

      <footer className="portal-footer">
        <span>Simulated time system active.</span>
      </footer>
    </div>
  )
}

function LogoutIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

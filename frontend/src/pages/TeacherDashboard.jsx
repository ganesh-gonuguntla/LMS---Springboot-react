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
    createAssignment,
    setMessage,
    fetchSubmissions,
  } = useApp()

  const [showStudentList, setShowStudentList] = useState(false)
  const [selectedAssignmentSubmissionsId, setSelectedAssignmentSubmissionsId] = useState(null)
  const [submissionsList, setSubmissionsList] = useState([])
  const [selectedTextSubmission, setSelectedTextSubmission] = useState(null)

  const handleViewSubmissions = async (assignmentId) => {
    setSelectedAssignmentSubmissionsId(assignmentId)
    const list = await fetchSubmissions(assignmentId)
    setSubmissionsList(list || [])
  }

  const handleOpenSubmission = (sub) => {
    if (sub.fileContent) {
      const newTab = window.open()
      if (newTab) {
        newTab.document.title = sub.fileName || 'Submission'
        newTab.document.body.style.margin = '0'
        newTab.document.body.style.display = 'grid'
        newTab.document.body.style.placeItems = 'center'
        newTab.document.body.style.background = '#1a1a1a'
        if (sub.fileContent.startsWith('data:image/')) {
          newTab.document.body.innerHTML = `<img src="${sub.fileContent}" style="max-width:100%; max-height:100vh; object-fit:contain;" />`
        } else {
          newTab.document.body.innerHTML = `<iframe src="${sub.fileContent}" frameborder="0" style="width:100%; height:100vh; border:none;" allowfullscreen></iframe>`
        }
      } else {
        const link = document.createElement('a')
        link.href = sub.fileContent
        link.download = sub.fileName || 'submission'
        link.click()
      }
    } else {
      setSelectedTextSubmission(sub)
    }
  }

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    dueDate: '',
    submissionType: 'TEXT',
    allowedFileType: 'text',
    documentName: '',
    documentContent: '',
  })

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      setNewAssignment((prev) => ({
        ...prev,
        documentName: file.name,
        documentContent: reader.result,
      }))
    }
    reader.readAsDataURL(file)
  }

  const handleCreateAssignment = async (e) => {
    e.preventDefault()
    if (!newAssignment.title.trim() || !newAssignment.description.trim() || !newAssignment.dueDate) {
      setMessage('Please fill in all required fields.')
      return
    }

    const formattedDueDate = newAssignment.dueDate.includes(':') && newAssignment.dueDate.split(':').length === 2
      ? `${newAssignment.dueDate}:00`
      : newAssignment.dueDate

    const success = await createAssignment({
      title: newAssignment.title,
      description: newAssignment.description,
      dueDate: formattedDueDate,
      submissionType: newAssignment.submissionType,
      documentName: newAssignment.documentName || null,
      documentContent: newAssignment.documentContent || null,
      allowedFileType: newAssignment.submissionType === 'TEXT' ? 'text' : newAssignment.allowedFileType,
    })

    if (success) {
      setIsModalOpen(false)
      setNewAssignment({
        title: '',
        description: '',
        dueDate: '',
        submissionType: 'TEXT',
        allowedFileType: 'text',
        documentName: '',
        documentContent: '',
      })
    }
  }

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

  if (selectedAssignmentSubmissionsId !== null) {
    const activeAssign = assignments.find(a => a.id === selectedAssignmentSubmissionsId)
    return (
      <div className="shell portal-shell">
        <PageHeader
          eyebrow="Teacher portal"
          title={`Submissions: ${activeAssign?.title || 'Assignment'}`}
          subtitle={`Review and download student homework files and responses. Allowed format: ${activeAssign?.allowedFileType?.toUpperCase() || 'ANY'}`}
          action={
            <button className="ghost-button logout-button" onClick={() => setSelectedAssignmentSubmissionsId(null)}>
              ← Back to Dashboard
            </button>
          }
        />

        {message && <p className="message banner-message">{message}</p>}

        <section className="card panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Class Submissions</p>
              <h3>Student Submission Directory</h3>
            </div>
            <button className="pill-button" onClick={() => handleViewSubmissions(selectedAssignmentSubmissionsId)}>
              Refresh Submissions
            </button>
          </div>
          <p className="subtitle" style={{ marginBottom: '24px' }}>
            Click &quot;Open Submission&quot; to view text content or open/download files.
          </p>

          <div className="student-list" style={{ display: 'grid', gap: '16px' }}>
            {students.map((student) => {
              const submission = submissionsList.find(sub => sub.studentId === student.id)
              return (
                <div className="student-row" key={student.id} style={{ padding: '20px', borderRadius: '16px', background: 'rgba(252, 248, 242, 0.6)', border: '1px solid var(--border)' }}>
                  <div className="student-cell">
                    <span className="avatar">{student.name.charAt(0)}</span>
                    <div>
                      <strong>{student.name}</strong>
                      <p className="subtitle">ID #{student.id}</p>
                    </div>
                  </div>
                  <div className="student-row__meta" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    {submission ? (
                      <>
                        <span className="status-chip status-chip--present">Submitted</span>
                        <button className="primary-button" style={{ padding: '8px 16px', fontSize: '0.85rem' }} onClick={() => handleOpenSubmission(submission)}>
                          Open Submission
                        </button>
                      </>
                    ) : (
                      <span className="status-chip status-chip--absent">Pending</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {selectedTextSubmission && (
          <div className="modal-backdrop">
            <div className="modal-card" style={{ width: 'min(500px, 100%)' }}>
              <div className="modal-header">
                <h3>Response from {selectedTextSubmission.studentName}</h3>
                <button type="button" className="close-button" onClick={() => setSelectedTextSubmission(null)}>×</button>
              </div>
              <div style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <p className="submission-type" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Submitted on: <strong>{new Date(selectedTextSubmission.submittedAt).toLocaleString()}</strong>
                </p>
                <div style={{ background: 'var(--snow)', border: '1px solid var(--border)', padding: '20px', borderRadius: '12px', minHeight: '120px', whiteSpace: 'pre-wrap', color: 'var(--text)' }}>
                  {selectedTextSubmission.content}
                </div>
                <div className="modal-actions" style={{ marginTop: '10px' }}>
                  <button type="button" className="primary-button" onClick={() => setSelectedTextSubmission(null)}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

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
          <button className="primary-button" onClick={() => setIsModalOpen(true)}>
            Create Assignment
          </button>
        </div>
        <div className="assignment-list">
          {assignments.map((assignment) => (
            <div className="assignment-chip" key={assignment.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <div>
                <strong>{assignment.title}</strong>
                <p className="subtitle">Due {assignment.dueDate} • Type: {assignment.type}</p>
                {assignment.documentName && (
                  <p className="subtitle">
                    Ref: <a href={assignment.documentContent} download={assignment.documentName} className="download-link" style={{ color: 'var(--green-deep)', fontWeight: 'bold' }}>{assignment.documentName}</a>
                  </p>
                )}
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button type="button" className="pill-button" onClick={() => handleViewSubmissions(assignment.id)} style={{ padding: '6px 12px', fontSize: '0.8rem', cursor: 'pointer' }}>
                  Submissions
                </button>
                <span className={`badge badge--${assignment.status}`}>{assignment.status}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Create New Assignment</h3>
              <button type="button" className="close-button" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleCreateAssignment} className="modal-form">
              <label>
                Assignment Title *
                <input
                  type="text"
                  required
                  value={newAssignment.title}
                  onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
                  placeholder="Enter assignment title"
                />
              </label>

              <label>
                Description *
                <textarea
                  required
                  value={newAssignment.description}
                  onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
                  placeholder="Describe the assignment task..."
                  rows={4}
                />
              </label>

              <div className="form-row">
                <label>
                  Due Date & Time *
                  <input
                    type="datetime-local"
                    required
                    value={newAssignment.dueDate}
                    onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                  />
                </label>

                <label>
                  Submission Mode *
                  <select
                    value={newAssignment.submissionType}
                    onChange={(e) => {
                      const type = e.target.value;
                      setNewAssignment({
                        ...newAssignment,
                        submissionType: type,
                        allowedFileType: type === 'TEXT' ? 'text' : 'pdf'
                      });
                    }}
                  >
                    <option value="TEXT">Text only</option>
                    <option value="FILE">File upload only</option>
                    <option value="BOTH">Text & File upload</option>
                  </select>
                </label>
              </div>

              {newAssignment.submissionType !== 'TEXT' && (
                <label>
                  Allowed File Format *
                  <select
                    value={newAssignment.allowedFileType}
                    onChange={(e) => setNewAssignment({ ...newAssignment, allowedFileType: e.target.value })}
                  >
                    <option value="pdf">PDF (.pdf)</option>
                    <option value="image">Image (PNG, JPG)</option>
                    <option value="any">Any file format</option>
                  </select>
                </label>
              )}

              <div className="file-input-wrapper">
                <span className="file-input-label">Reference Material / Question Paper (Optional)</span>
                <input type="file" onChange={handleFileChange} className="file-input" />
                {newAssignment.documentName && (
                  <p className="selected-file">
                    Selected: <strong>{newAssignment.documentName}</strong>
                  </p>
                )}
              </div>

              <div className="modal-actions">
                <button type="button" className="ghost-button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Publish Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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

import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import AttendanceRing from '../components/AttendanceRing'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import { calculateAttendancePercentage } from '../utils/attendance'

export default function StudentPortal() {
  const { currentUser, logout, students, assignments, submitAssignment, message } = useApp()
  const [activeAssignmentId, setActiveAssignmentId] = useState(null)
  const [submissionText, setSubmissionText] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)

  const studentRecord = useMemo(
    () => students.find((student) => student.id === currentUser?.studentId),
    [students, currentUser],
  )

  const attendancePercentage = calculateAttendancePercentage(studentRecord?.attendanceLog)

  const pendingAssignments = useMemo(
    () => assignments.filter((assignment) => assignment.status === 'pending'),
    [assignments],
  )

  const completedAssignments = useMemo(
    () => assignments.filter((assignment) => assignment.status === 'done'),
    [assignments],
  )

  const activeAssignment = assignments.find((item) => item.id === activeAssignmentId)

  const openAssignment = (assignmentId) => {
    setActiveAssignmentId(assignmentId)
    setSubmissionText('')
    setSelectedFile(null)
  }

  const closeSubmission = () => {
    setActiveAssignmentId(null)
    setSubmissionText('')
    setSelectedFile(null)
  }

  const handleSubmit = async () => {
    if (!activeAssignment) return

    if (activeAssignment.type === 'text' && !submissionText.trim()) {
      return
    }

    if (activeAssignment.type === 'file' && !selectedFile) {
      return
    }

    if (activeAssignment.type === 'both' && (!submissionText.trim() || !selectedFile)) {
      return
    }

    let fileContentBase64 = null
    if (selectedFile) {
      fileContentBase64 = await new Promise((resolve) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result)
        reader.readAsDataURL(selectedFile)
      })
    }

    submitAssignment(activeAssignment.id, currentUser?.studentId, {
      text: submissionText,
      fileName: selectedFile?.name || null,
      fileContent: fileContentBase64
    })

    closeSubmission()
  }

  return (
    <div className="shell portal-shell">
      <PageHeader
        eyebrow="Student portal"
        title={`Hello, ${currentUser?.name}`}
        subtitle="Review your attendance, complete pending work, and track submitted assignments."
        action={
          <button className="ghost-button logout-button" onClick={logout}>
            <LogoutIcon />
            Logout
          </button>
        }
      />

      {message && <p className="message banner-message">{message}</p>}

      <section className="student-hero card">
        <AttendanceRing percentage={attendancePercentage} />
        <div className="student-hero__copy">
          <p className="eyebrow">Your progress</p>
          <h3>Stay on track this week</h3>
          <p className="subtitle">
            Your attendance percentage is calculated from daily records marked by your teacher.
          </p>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard label="Attendance" value={`${attendancePercentage}%`} hint="Overall class presence" />
        <StatCard
          label="Assignments to do"
          value={pendingAssignments.length}
          hint="Tap to open submission form"
          accent="brown"
        />
        <StatCard label="Assignments done" value={completedAssignments.length} hint="Successfully submitted" />
      </section>

      <section className="card panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">To do</p>
            <h3>Assignments you need to complete</h3>
          </div>
        </div>

        {pendingAssignments.length === 0 ? (
          <p className="empty-state">You&apos;re all caught up. No pending assignments.</p>
        ) : (
          <div className="assignment-list">
            {pendingAssignments.map((assignment) => (
              <button
                key={assignment.id}
                className="assignment-chip action-chip"
                onClick={() => openAssignment(assignment.id)}
              >
                <div>
                  <strong>{assignment.title}</strong>
                  <p className="subtitle">{assignment.description}</p>
                </div>
                <span className="badge">{assignment.type}</span>
              </button>
            ))}
          </div>
        )}

        {activeAssignment && (
          <div className="submission-card">
            <div className="submission-card__header">
              <div>
                <h4>{activeAssignment.title}</h4>
                <p className="subtitle">{activeAssignment.description}</p>
              </div>
              <button type="button" className="icon-button" onClick={closeSubmission} aria-label="Close">
                ×
              </button>
            </div>

            {activeAssignment.documentName && (
              <p className="reference-doc" style={{ margin: '12px 0 20px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Reference Material: <a href={activeAssignment.documentContent} download={activeAssignment.documentName} style={{ color: 'var(--green-deep)', fontWeight: 'bold', textDecoration: 'underline' }}>{activeAssignment.documentName}</a>
              </p>
            )}

            <p className="submission-type" style={{ marginBottom: '16px' }}>
              Submission type: <strong>{activeAssignment.type.toUpperCase()}</strong>
            </p>

            {(activeAssignment.type === 'text' || activeAssignment.type === 'both') && (
              <label className="text-input-label">
                Your response
                <textarea
                  value={submissionText}
                  onChange={(event) => setSubmissionText(event.target.value)}
                  placeholder="Write your answer here"
                />
              </label>
            )}

            {(activeAssignment.type === 'file' || activeAssignment.type === 'both') && (
              <div className="custom-file-upload">
                <span className="file-upload-label">
                  Upload your assignment file
                  {activeAssignment.allowedFileType && ` (Allowed format: ${activeAssignment.allowedFileType.toUpperCase()})`}
                </span>
                <label className="drag-drop-zone">
                  <UploadCloudIcon />
                  <span className="drag-drop-text">
                    {selectedFile ? (
                      <>
                        Selected: <strong className="selected-file-name">{selectedFile.name}</strong>
                        <span className="file-size"> ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                      </>
                    ) : (
                      "Drag & drop your file here, or click to browse"
                    )}
                  </span>
                  <input
                    type="file"
                    className="hidden-file-input"
                    accept={
                      activeAssignment.allowedFileType === 'pdf' ? '.pdf' :
                      activeAssignment.allowedFileType === 'image' ? 'image/*' :
                      activeAssignment.allowedFileType === 'text' ? '.txt,.doc,.docx' :
                      '*'
                    }
                    onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
                  />
                </label>
              </div>
            )}

            <div className="submission-actions">
              <button type="button" className="ghost-button" onClick={closeSubmission}>
                Cancel
              </button>
              <button
                type="button"
                className="primary-button"
                onClick={handleSubmit}
                disabled={
                  (activeAssignment.type === 'text' && !submissionText.trim()) ||
                  (activeAssignment.type === 'file' && !selectedFile) ||
                  (activeAssignment.type === 'both' && (!submissionText.trim() || !selectedFile))
                }
              >
                Submit assignment
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="card panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Completed</p>
            <h3>Your finished tasks</h3>
          </div>
        </div>

        {completedAssignments.length === 0 ? (
          <p className="empty-state">No completed assignments yet.</p>
        ) : (
          <div className="assignment-list">
            {completedAssignments.map((assignment) => (
              <div className="assignment-chip completed-chip" key={assignment.id}>
                <div>
                  <strong>{assignment.title}</strong>
                  <p className="subtitle">
                    {assignment.submissionText || assignment.selectedFileName || 'Submitted'}
                  </p>
                </div>
                <span className="badge badge--done">submitted</span>
              </div>
            ))}
          </div>
        )}
      </section>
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

function UploadCloudIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="upload-icon"
      style={{ marginRight: '8px', color: 'var(--green-deep)' }}
    >
      <path d="M21.2 15c.7-1.2 1-2.5.7-3.9-.5-2-2-3.5-4-3.9h-1C16.1 4.7 13.5 3 10.5 3 6.9 3 4 5.9 4 9.5c0 .7.1 1.4.3 2.1C2.6 12.4 1.5 14 1.5 16c0 2.2 1.8 4 4 4h12.5c2.2 0 4-1.8 4-4z" />
      <polyline points="16 16 12 12 8 16" />
      <line x1="12" y1="12" x2="12" y2="21" />
    </svg>
  )
}


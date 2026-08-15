import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AppContext = createContext(null)
const API_BASE = 'http://localhost:8080/api/v1'

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser')
    return saved ? JSON.parse(saved) : null
  })
  
  const [students, setStudents] = useState([])
  const [assignments, setAssignments] = useState([])
  const [message, setMessage] = useState('')

  // Simulated system time and selected date for viewing/marking attendance
  const [simulatedDate, setSimulatedDate] = useState('2026-07-29')
  const [simulatedTime, setSimulatedTime] = useState('08:30')
  const [selectedDate, setSelectedDate] = useState('2026-07-29')
  const [autoMarkedDates, setAutoMarkedDates] = useState([])

  // Fetch initial data from backend
  const fetchData = async () => {
    try {
      // Fetch assignments
      const resAssignments = await fetch(`${API_BASE}/assignments`)
      if (resAssignments.ok) {
        const assignmentsData = await resAssignments.json()
        const mapped = assignmentsData.map(item => ({
          id: item.id,
          title: item.title,
          description: item.description,
          type: item.submissionType ? item.submissionType.toLowerCase() : 'text',
          status: 'pending', // default, calculated dynamically per student below
          dueDate: item.dueDate ? item.dueDate.slice(0, 10) : '',
          documentName: item.documentName || null,
          documentContent: item.documentContent || null,
          allowedFileType: item.allowedFileType || null
        }))
        setAssignments(mapped)
      }

      // Fetch students with logs
      const resStudents = await fetch(`${API_BASE}/assignments/teacher/students`)
      if (resStudents.ok) {
        const studentsData = await resStudents.json()
        setStudents(studentsData)
      }
    } catch (err) {
      console.error('Error fetching data from backend:', err)
    }
  }

  // Reload data on mount or when currentUser changes
  useEffect(() => {
    fetchData()
  }, [currentUser])

  // Map student record dynamically to calculate sorted list of students
  const sortedStudents = useMemo(() => {
    return [...students].sort((a, b) => {
      const getPercentage = (logs) => {
        if (!logs || !logs.length) return 0
        const weights = { present: 100, late: 50, absent: 0 }
        const total = logs.reduce((sum, entry) => sum + (weights[entry.status.toLowerCase()] ?? 0), 0)
        return Math.round(total / logs.length)
      }
      return getPercentage(a.attendanceLog) - getPercentage(b.attendanceLog)
    })
  }, [students])

  // Count students who completed a recent assignment (meaning they have at least one submission)
  const completedRecentCount = useMemo(() => {
    return students.filter(s => s.completedRecent).length
  }, [students])

  const registerUser = async ({ name, email, password, role }) => {
    try {
      const nameParts = name.trim().split(/\s+/)
      const firstName = nameParts[0] || name
      const lastName = nameParts.slice(1).join(' ') || '.'
      const username = email.split('@')[0]

      const response = await fetch(`${API_BASE}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          email,
          password,
          firstName,
          lastName,
          role: role.toUpperCase()
        })
      })

      const data = await response.json()
      if (response.ok) {
        setMessage('Registration successful. Please sign in with your new account.')
        return true
      } else {
        if (data.errors) {
          const errMsg = Object.values(data.errors).join(', ')
          setMessage(errMsg)
        } else {
          setMessage(data.message || 'An error occurred during registration.')
        }
        return false
      }
    } catch (err) {
      setMessage('Cannot connect to authentication service.')
      return false
    }
  }

  const loginUser = async ({ email, password }) => {
    try {
      const response = await fetch(`${API_BASE}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()
      if (response.ok) {
        const mappedUser = {
          id: data.id,
          name: `${data.firstName} ${data.lastName}`,
          email: data.email,
          role: data.roles.includes('ROLE_TEACHER') ? 'teacher' : 'student',
          studentId: data.id
        }
        setCurrentUser(mappedUser)
        localStorage.setItem('currentUser', JSON.stringify(mappedUser))
        setMessage(`Welcome back, ${mappedUser.name}.`)
        return true
      } else {
        if (data.errors) {
          const errMsg = Object.values(data.errors).join(', ')
          setMessage(errMsg)
        } else {
          setMessage(data.message || 'Invalid email or password.')
        }
        return false
      }
    } catch (err) {
      setMessage('Cannot connect to authentication service.')
      return false
    }
  }

  const logout = () => {
    setCurrentUser(null)
    localStorage.removeItem('currentUser')
    setMessage('You have been logged out.')
  }

  const markAttendance = async (studentId, status, date = selectedDate) => {
    try {
      const response = await fetch(`${API_BASE}/assignments/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          date,
          status
        })
      })

      if (response.ok) {
        // Refresh local data
        await fetchData()
        setMessage(`Attendance updated for ${date}.`)
        return true
      } else {
        const data = await response.json()
        setMessage(data.message || 'Failed to update attendance.')
        return false
      }
    } catch (err) {
      setMessage('Server error while saving attendance.')
      return false
    }
  }

  const triggerNineAmUpdate = async (date = simulatedDate) => {
    try {
      for (const student of students) {
        const hasEntry = student.attendanceLog.some((entry) => entry.date === date)
        if (!hasEntry) {
          await fetch(`${API_BASE}/assignments/attendance`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              studentId: student.id,
              date,
              status: 'absent'
            })
          })
        }
      }
      
      await fetchData()
      if (!autoMarkedDates.includes(date)) {
        setAutoMarkedDates((prev) => [...prev, date])
      }
      setMessage(`9:00 AM auto-update run completed for ${date}. Unmarked students marked as absent.`)
    } catch (err) {
      console.error('Error running 9:00 AM update:', err)
      setMessage('Error running 9:00 AM auto-update.')
    }
  }

  const createAssignment = async ({ title, description, dueDate, submissionType, documentName, documentContent, allowedFileType }) => {
    try {
      const response = await fetch(`${API_BASE}/assignments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          dueDate,
          submissionType: submissionType.toUpperCase(),
          documentName,
          documentContent,
          allowedFileType
        })
      })

      const data = await response.json()
      if (response.ok) {
        setMessage('Assignment created successfully.')
        await fetchData()
        return true
      } else {
        if (data.errors) {
          const errMsg = Object.values(data.errors).join(', ')
          setMessage(errMsg)
        } else {
          setMessage(data.message || 'Failed to create assignment.')
        }
        return false
      }
    } catch (err) {
      setMessage('Server error while creating assignment.')
      return false
    }
  }

  const fetchSubmissions = async (assignmentId) => {
    try {
      const response = await fetch(`${API_BASE}/assignments/${assignmentId}/submissions`)
      if (response.ok) {
        return await response.json()
      } else {
        setMessage('Failed to fetch assignment submissions.')
        return []
      }
    } catch (err) {
      setMessage('Server error while fetching submissions.')
      return []
    }
  }

  const submitAssignment = async (assignmentId, studentId, payload) => {
    try {
      const response = await fetch(`${API_BASE}/assignments/${assignmentId}/submit/${studentId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: payload.text || `File: ${payload.fileName}`,
          fileName: payload.fileName || null,
          fileContent: payload.fileContent || null
        })
      })

      if (response.ok) {
        await fetchData()
        setMessage('Assignment submitted successfully.')
        return true
      } else {
        const data = await response.json()
        setMessage(data.message || 'Failed to submit assignment.')
        return false
      }
    } catch (err) {
      setMessage('Server error while submitting assignment.')
      return false
    }
  }

  // Calculate dynamic list of assignments (injecting submission status based on logged-in student)
  const mappedAssignments = useMemo(() => {
    const studentRecord = students.find((s) => s.id === currentUser?.studentId)
    return assignments.map((a) => ({
      ...a,
      status: studentRecord?.submittedAssignmentIds?.includes(a.id) ? 'done' : 'pending'
    }))
  }, [assignments, students, currentUser])

  const value = {
    currentUser,
    students,
    sortedStudents,
    assignments: mappedAssignments,
    message,
    completedRecentCount,
    simulatedDate,
    setSimulatedDate,
    simulatedTime,
    setSimulatedTime,
    selectedDate,
    setSelectedDate,
    autoMarkedDates,
    triggerNineAmUpdate,
    setMessage,
    registerUser,
    loginUser,
    logout,
    markAttendance,
    submitAssignment,
    createAssignment,
    fetchSubmissions,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}

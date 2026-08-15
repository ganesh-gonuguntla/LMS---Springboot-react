const STATUS_WEIGHT = {
  present: 100,
  late: 50,
  absent: 0,
}

export function getTodayKey() {
  return new Date().toISOString().slice(0, 10)
}

export function calculateAttendancePercentage(attendanceLog = []) {
  if (!attendanceLog.length) return 0
  const total = attendanceLog.reduce((sum, entry) => sum + (STATUS_WEIGHT[entry.status] ?? 0), 0)
  return Math.round(total / attendanceLog.length)
}

export function getDateStatus(attendanceLog = [], date) {
  if (!date) return null
  return attendanceLog.find((entry) => entry.date === date)?.status ?? null
}

export function getTodayStatus(attendanceLog = []) {
  return getDateStatus(attendanceLog, getTodayKey())
}

export function upsertDateAttendance(attendanceLog = [], status, date) {
  if (!date) return attendanceLog
  const existing = attendanceLog.findIndex((entry) => entry.date === date)

  if (existing >= 0) {
    return attendanceLog.map((entry, index) =>
      index === existing ? { ...entry, status } : entry,
    )
  }

  return [...attendanceLog, { date, status }]
}

export function upsertTodayAttendance(attendanceLog = [], status) {
  return upsertDateAttendance(attendanceLog, status, getTodayKey())
}

export function formatStatusLabel(status) {
  if (!status) return 'Not marked'
  return status.charAt(0).toUpperCase() + status.slice(1)
}


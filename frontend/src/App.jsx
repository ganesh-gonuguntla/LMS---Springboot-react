import { AppProvider, useApp } from './context/AppContext'
import AuthPage from './pages/AuthPage'
import StudentPortal from './pages/StudentPortal'
import TeacherDashboard from './pages/TeacherDashboard'
import './App.css'

function AppRoutes() {
  const { currentUser } = useApp()

  if (!currentUser) {
    return <AuthPage />
  }

  if (currentUser.role === 'teacher') {
    return <TeacherDashboard />
  }

  return <StudentPortal />
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  )
}

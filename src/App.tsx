import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute'
import Assignments from './pages/Assignments'
import Attendance from './pages/Attendance'
import Dashboard from './pages/Dashboard'
import Exams from './pages/Exams'
import Landing from './pages/Landing'
import Library from './pages/Library'
import Login from './pages/Login'
import MyResources from './pages/MyResources'
import Notes from './pages/Notes'
import Notifications from './pages/Notifications'
import Profile from './pages/Profile'
import ProfileSetup from './pages/ProfileSetup'
import Progress from './pages/Progress'
import Register from './pages/Register'
import Settings from './pages/Settings'
import SmartSearch from './pages/SmartSearch'
import Timetable from './pages/Timetable'
import Verify from './pages/Verify'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute requireProfile={false} />}>
        <Route path="/verify" element={<Verify />} />
        <Route path="/profile-setup" element={<ProfileSetup />} />
      </Route>

      <Route element={<ProtectedRoute requireProfile />}>
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="timetable" element={<Timetable />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="notes" element={<Notes />} />
          <Route path="resources" element={<MyResources />} />
          <Route path="library" element={<Library />} />
          <Route path="exams" element={<Exams />} />
          <Route path="progress" element={<Progress />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="search" element={<SmartSearch />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

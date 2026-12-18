import { Navigate, Route, Routes } from 'react-router-dom'
import './admin.css'
import AdminLayout from './AdminLayout'
import Activity from './pages/Activity'
import { AdminAuthProvider, RequireAdmin } from './auth'
import Dashboard from './pages/Dashboard'
import Deploy from './pages/Deploy'
import LeadDetail from './pages/LeadDetail'
import Leads from './pages/Leads'
import Login from './pages/Login'
import Messages from './pages/Messages'
import { ForgotPassword, ResetPassword } from './pages/ForgotPassword'
import Profile from './pages/Profile'
import Reports from './pages/Reports'
import Services from './pages/Services'
import Seo from './pages/Seo'
import Settings from './pages/Settings'
import Testimonials from './pages/Testimonials'
import Users from './pages/Users'

/** Everything under /admin. Lazy-loaded so public visitors never download it. */
export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="leads" element={<Leads />} />
          <Route path="leads/:id" element={<LeadDetail />} />
          <Route path="messages" element={<Messages />} />
          <Route path="seo" element={<Seo />} />
          <Route path="services" element={<Services />} />
          <Route path="testimonials" element={<Testimonials />} />
          <Route path="settings" element={<Settings />} />
          <Route path="reports" element={<Reports />} />
          <Route path="profile" element={<Profile />} />
          <Route path="users" element={<Users />} />
          <Route path="activity" element={<Activity />} />
          <Route path="deploy" element={<Deploy />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  )
}

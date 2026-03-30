import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { Loading } from './components/common';

// Auth pages
import Login    from './pages/Login';
import Register from './pages/Register';

// Student pages
import StudentDashboard  from './pages/student/Dashboard';
import StudentJobs       from './pages/student/Jobs';
import StudentApplications from './pages/student/Applications';
import StudentProfile    from './pages/student/Profile';

// Company pages
import CompanyDashboard  from './pages/company/Dashboard';
import { CompanyJobs, JobApplicants } from './pages/company/Jobs';
import PostJob           from './pages/company/PostJob';

// Admin pages
import AdminDashboard  from './pages/admin/Dashboard';
import AdminStudents   from './pages/admin/Students';
import { AdminCompanies, AdminJobs } from './pages/admin/CompaniesAndJobs';
import AdminStatistics from './pages/admin/Statistics';

/* ─── Protected Route ────────────────────────────── */
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loading /></div>;
  if (!user)   return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

/* ─── Default redirect ───────────────────────────── */
const RoleRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user)   return <Navigate to="/login" replace />;
  const dest = { student: '/student/dashboard', company: '/company/dashboard', admin: '/admin/dashboard' };
  return <Navigate to={dest[user.role] || '/login'} replace />;
};

/* ─── Company Applicants with jobId from URL ─────── */
const ApplicantsRoute = () => {
  const jobId = window.location.pathname.split('/')[3];
  return <JobApplicants jobId={jobId} />;
};

/* ─── App ────────────────────────────────────────── */
function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Student */}
      <Route path="/student/dashboard"    element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/jobs"         element={<ProtectedRoute roles={['student']}><StudentJobs /></ProtectedRoute>} />
      <Route path="/student/applications" element={<ProtectedRoute roles={['student']}><StudentApplications /></ProtectedRoute>} />
      <Route path="/student/profile"      element={<ProtectedRoute roles={['student']}><StudentProfile /></ProtectedRoute>} />

      {/* Company */}
      <Route path="/company/dashboard"            element={<ProtectedRoute roles={['company']}><CompanyDashboard /></ProtectedRoute>} />
      <Route path="/company/jobs"                 element={<ProtectedRoute roles={['company']}><CompanyJobs /></ProtectedRoute>} />
      <Route path="/company/post-job"             element={<ProtectedRoute roles={['company']}><PostJob /></ProtectedRoute>} />
      <Route path="/company/jobs/:jobId/applicants" element={<ProtectedRoute roles={['company']}><ApplicantsRoute /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin/dashboard"   element={<ProtectedRoute roles={['admin','super_admin','placement_officer']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/students"    element={<ProtectedRoute roles={['admin','super_admin','placement_officer']}><AdminStudents /></ProtectedRoute>} />
      <Route path="/admin/companies"   element={<ProtectedRoute roles={['admin','super_admin','placement_officer']}><AdminCompanies /></ProtectedRoute>} />
      <Route path="/admin/jobs"        element={<ProtectedRoute roles={['admin','super_admin','placement_officer']}><AdminJobs /></ProtectedRoute>} />
      <Route path="/admin/statistics"  element={<ProtectedRoute roles={['admin','super_admin','placement_officer']}><AdminStatistics /></ProtectedRoute>} />

      {/* Default */}
      <Route path="/"   element={<RoleRedirect />} />
      <Route path="*"   element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '0.88rem',
              borderRadius: '8px',
              background: '#0e1117',
              color: '#fff',
            },
            success: { iconTheme: { primary: '#4a7c59', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#b03a3a', secondary: '#fff' } },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

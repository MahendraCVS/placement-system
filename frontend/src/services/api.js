import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle global errors
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message;
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    } else if (err.response?.status === 403) {
      toast.error(msg || 'Access denied.');
    } else if (err.response?.status >= 500) {
      toast.error('Server error. Please try again.');
    }
    return Promise.reject(err);
  }
);

export default api;

/* ── Auth ─────────────────────────────────────── */
export const authAPI = {
  registerStudent: (data) => api.post('/auth/register/student', data),
  registerCompany: (data) => api.post('/auth/register/company', data),
  login:           (data) => api.post('/auth/login', data),
  getMe:           ()     => api.get('/auth/me'),
  logout:          ()     => api.post('/auth/logout'),
  changePassword:  (data) => api.put('/auth/change-password', data),
};

/* ── Student ──────────────────────────────────── */
export const studentAPI = {
  getProfile:    ()       => api.get('/students/profile'),
  updateProfile: (data)   => api.put('/students/profile', data),
  getDashboard:  ()       => api.get('/students/dashboard'),
  getEligibleJobs: ()     => api.get('/students/eligible-jobs'),
  getApplications: ()     => api.get('/students/applications'),
  applyForJob:   (jobId)  => api.post(`/students/apply/${jobId}`),
  withdrawJob:   (jobId)  => api.put(`/students/withdraw/${jobId}`),
  uploadResume:  (formData) =>
    api.post('/students/upload-resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

/* ── Company ──────────────────────────────────── */
export const companyAPI = {
  getProfile:    ()                         => api.get('/companies/profile'),
  updateProfile: (data)                     => api.put('/companies/profile', data),
  getDashboard:  ()                         => api.get('/companies/dashboard'),
  postJob:       (data)                     => api.post('/companies/jobs', data),
  getJobs:       ()                         => api.get('/companies/jobs'),
  getApplicants: (jobId)                    => api.get(`/companies/jobs/${jobId}/applicants`),
  updateStatus:  (jobId, studentId, data)   => api.put(`/companies/jobs/${jobId}/applicants/${studentId}`, data),
};

/* ── Admin ────────────────────────────────────── */
export const adminAPI = {
  getDashboard:    ()           => api.get('/admin/dashboard'),
  getStatistics:   ()           => api.get('/admin/statistics'),
  getStudents:     (params)     => api.get('/admin/students', { params }),
  verifyStudent:   (id)         => api.put(`/admin/students/${id}/verify`),
  freezeStudent:   (id, data)   => api.put(`/admin/students/${id}/freeze`, data),
  getCompanies:    (params)     => api.get('/admin/companies', { params }),
  verifyCompany:   (id)         => api.put(`/admin/companies/${id}/verify`),
  getJobs:         (params)     => api.get('/admin/jobs', { params }),
  approveJob:      (id)         => api.put(`/admin/jobs/${id}/approve`),
};

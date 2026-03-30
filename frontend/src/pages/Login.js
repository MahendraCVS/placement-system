import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, GraduationCap, Building2, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useLocation } from "react-router-dom";
import { useEffect } from "react";


const ROLES = [
  { key: 'student', label: 'Student', icon: GraduationCap },
  { key: 'company', label: 'Company', icon: Building2 },
  { key: 'admin',   label: 'Admin',   icon: Shield },
];

const roleHome = { student: '/student/dashboard', company: '/company/dashboard', admin: '/admin/dashboard' };

export default function Login() {
  const [role,     setRole]     = useState('student');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPwd,  setShowPwd]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill in all fields');
    setLoading(true);
    try {
      const { data } = await authAPI.login({ email, password, role });
      login(data.data.user, data.data.token);
      toast.success(`Welcome back!`);
      navigate(roleHome[data.data.user.role] || '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div className="auth-page">
      {/* Left Panel */}
      <div className="auth-panel-left">
        <div className="auth-brand">PlaceIT<br/>Portal</div>
        <p className="auth-tagline">
          A unified platform connecting talented students with the companies that need them most.
        </p>
        <div className="auth-features">
          {[
            'Auto-eligibility checks based on CGPA & branch',
            'Real-time application status tracking',
            'One-platform for students, companies & admin',
            'Transparent placement statistics',
          ].map(f => (
            <div key={f} className="auth-feature-item">
              <div className="auth-feature-dot" />
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="auth-panel-right">
        <div className="auth-form-box">
          <h2 className="auth-form-title">Sign in</h2>
          <p className="auth-form-sub">Welcome back. Choose your role to continue.</p>

          {/* Role Tabs */}
          <div className="role-tabs">
            {ROLES.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                className={`role-tab${role === key ? ' active' : ''}`}
                onClick={() => setRole(key)}
                type="button"
              >
                <Icon size={14} style={{ display: 'inline', marginRight: 5 }} />
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                className="form-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  className="form-input"
                  type={showPwd ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(p => !p)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-full" style={{ marginTop: 8 }} disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider" style={{ marginTop: 24 }}>or</div>
          <div style={{ marginTop: "16px", textAlign: "center" }}>
            <button
            style={{
              padding: "10px 20px",
              backgroundColor: "#4285F4",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
              width: "100%"
              }}
              onClick={() => {
                window.open("http://localhost:5000/auth/google", "_self");
              }}
              >
                Continue with Google
              </button>
            </div>

          {role === 'student' && (
            <p style={{ textAlign: 'center', fontSize: '0.88rem', color: '#6b7280', marginTop: 16 }}>
              New student?{' '}
              <Link to="/register" style={{ color: 'var(--gold)', fontWeight: 600, textDecoration: 'none' }}>
                Register here
              </Link>
            </p>
          )}
          {role === 'company' && (
            <p style={{ textAlign: 'center', fontSize: '0.88rem', color: '#6b7280', marginTop: 16 }}>
              New company?{' '}
              <Link to="/register?type=company" style={{ color: 'var(--gold)', fontWeight: 600, textDecoration: 'none' }}>
                Register here
              </Link>
            </p>
          )}

          <div className="alert alert-info" style={{ marginTop: 20, fontSize: '0.8rem' }}>
            <Shield size={14} />
            <div>
              <strong>Demo credentials:</strong><br />
              Admin: admin@placement.com / admin123<br />
              Student: rahul@student.com / student123<br />
              Company: hr@techsolutions.com / company123
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

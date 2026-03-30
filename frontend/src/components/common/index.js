import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, User, Briefcase, FileText,
  Building2, Users, CheckCircle2, BarChart3,
  LogOut, Settings, ChevronRight
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

/* ─── Sidebar ──────────────────────────────────────── */
const studentNav = [
  { to: '/student/dashboard',    icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/student/jobs',         icon: Briefcase,       label: 'Browse Jobs'   },
  { to: '/student/applications', icon: FileText,        label: 'Applications'  },
  { to: '/student/profile',      icon: User,            label: 'My Profile'    },
];

const companyNav = [
  { to: '/company/dashboard',    icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/company/jobs',         icon: Briefcase,       label: 'Posted Jobs'   },
  { to: '/company/post-job',     icon: ChevronRight,    label: 'Post a Job'    },
  { to: '/company/profile',      icon: Building2,       label: 'Company Profile'},
];

const adminNav = [
  { to: '/admin/dashboard',      icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/admin/students',       icon: Users,           label: 'Students'      },
  { to: '/admin/companies',      icon: Building2,       label: 'Companies'     },
  { to: '/admin/jobs',           icon: Briefcase,       label: 'Job Postings'  },
  { to: '/admin/statistics',     icon: BarChart3,       label: 'Statistics'    },
];

const navByRole = { student: studentNav, company: companyNav, admin: adminNav };

export const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login');
  };

  const navItems = navByRole[user?.role] || [];
  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  const displayName = user?.name || user?.companyName || 'User';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-mark">PlaceIT</span>
        <span className="logo-sub">Placement Portal</span>
      </div>

      <nav className="sidebar-nav">
        <span className="nav-section-label">Navigation</span>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <Icon className="nav-icon" size={15} />
            {label}
          </NavLink>
        ))}

        <span className="nav-section-label" style={{ marginTop: 12 }}>Account</span>
        {user?.role === 'student' && (
          <NavLink to="/student/settings" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <Settings className="nav-icon" size={15} />
            Settings
          </NavLink>
        )}
        <button onClick={handleLogout} className="nav-item" style={{ color: '#f87171' }}>
          <LogOut className="nav-icon" size={15} />
          Logout
        </button>
      </nav>

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{displayName.split(' ')[0]}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
      </div>
    </aside>
  );
};

/* ─── Topbar ───────────────────────────────────────── */
export const Topbar = ({ title }) => {
  const { user } = useAuth();
  const displayName = user?.name || user?.companyName || '';
  const initials = displayName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  const now = new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <header className="topbar" style={{ marginLeft: 240 }}>
      <div className="topbar-left">
        <span className="page-title">{title}</span>
      </div>
      <div className="topbar-right">
        <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>{now}</span>
        <div className="user-avatar" style={{ width: 34, height: 34, fontSize: '0.85rem' }}>{initials}</div>
      </div>
    </header>
  );
};

/* ─── Loading ──────────────────────────────────────── */
export const Loading = ({ text = 'Loading…' }) => (
  <div className="loader" style={{ flexDirection: 'column', gap: 12 }}>
    <div className="spinner" />
    <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>{text}</span>
  </div>
);

/* ─── EmptyState ───────────────────────────────────── */
export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="empty-state">
    <div className="empty-state-icon">
      {Icon && <Icon size={24} />}
    </div>
    <div className="empty-state-title">{title}</div>
    {description && <p style={{ fontSize: '0.85rem', marginBottom: 16 }}>{description}</p>}
    {action}
  </div>
);

/* ─── StatusBadge ──────────────────────────────────── */
const statusConfig = {
  Applied:     { cls: 'badge-sky',     dot: 'applied'  },
  Shortlisted: { cls: 'badge-amber',   dot: 'pending'  },
  Rejected:    { cls: 'badge-crimson', dot: 'rejected' },
  Offered:     { cls: 'badge-gold',    dot: 'offered'  },
  Accepted:    { cls: 'badge-sage',    dot: 'verified' },
  Withdrawn:   { cls: 'badge-neutral', dot: 'pending'  },
  Active:      { cls: 'badge-sage',    dot: 'verified' },
  Closed:      { cls: 'badge-neutral', dot: 'frozen'   },
  Draft:       { cls: 'badge-amber',   dot: 'pending'  },
  Pending:     { cls: 'badge-amber',   dot: 'pending'  },
};

export const StatusBadge = ({ status }) => {
  const cfg = statusConfig[status] || { cls: 'badge-neutral', dot: 'pending' };
  return (
    <span className={`badge ${cfg.cls}`}>
      <span className={`status-dot ${cfg.dot}`} />
      {status}
    </span>
  );
};

/* ─── VerifiedBadge ────────────────────────────────── */
export const VerifiedBadge = ({ verified }) => (
  <span className={`badge ${verified ? 'badge-sage' : 'badge-amber'}`}>
    <span className={`status-dot ${verified ? 'verified' : 'pending'}`} />
    {verified ? 'Verified' : 'Pending'}
  </span>
);

/* ─── ConfirmModal ─────────────────────────────────── */
export const ConfirmModal = ({ open, title, message, onConfirm, onClose, danger }) => {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button onClick={onClose} className="btn btn-ghost btn-sm">✕</button>
        </div>
        <p style={{ fontSize: '0.9rem', color: '#4b5563', marginBottom: 24 }}>{message}</p>
        <div className="flex gap-3" style={{ justifyContent: 'flex-end' }}>
          <button onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button onClick={onConfirm} className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── DashboardLayout ──────────────────────────────── */
export const DashboardLayout = ({ title, children }) => (
  <div className="app-shell">
    <Sidebar />
    <div className="main-content" style={{ marginLeft: 240 }}>
      <Topbar title={title} />
      <main className="page-body">{children}</main>
    </div>
  </div>
);

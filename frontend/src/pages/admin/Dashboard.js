import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Building2, Briefcase, Clock } from 'lucide-react';
import { DashboardLayout, Loading, VerifiedBadge } from '../../components/common';
import { adminAPI } from '../../services/api';
import { format } from 'date-fns';

export default function AdminDashboard() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout title="Admin Dashboard"><Loading /></DashboardLayout>;

  const { pending, recent } = data || {};

  const actionCards = [
    {
      label: 'Students Pending',
      value: pending?.students || 0,
      color: 'amber', icon: Users,
      link: '/admin/students?verified=false',
      action: 'Verify Students',
    },
    {
      label: 'Companies Pending',
      value: pending?.companies || 0,
      color: 'sky', icon: Building2,
      link: '/admin/companies?verified=false',
      action: 'Verify Companies',
    },
    {
      label: 'Jobs Pending',
      value: pending?.jobs || 0,
      color: 'gold', icon: Briefcase,
      link: '/admin/jobs?approved=false',
      action: 'Approve Jobs',
    },
  ];

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="profile-hero" style={{ marginBottom: 28 }}>
        <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>🏛️</div>
        <div className="profile-name">Placement Control Panel</div>
        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem', marginTop: 4 }}>
          Manage students, companies, and job postings
        </p>
      </div>

      {/* Action Needed Cards */}
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginBottom: 16, color: '#6b7280' }}>Action Required</h3>
      <div className="stats-grid" style={{ marginBottom: 32 }}>
        {actionCards.map(({ label, value, color, icon: Icon, link, action }) => (
          <div key={label} className={`stat-card ${color}`} style={{ display: 'flex', flexDirection: 'column' }}>
            <div className={`stat-icon ${color}`}><Icon size={18} /></div>
            <div className="stat-value">{value}</div>
            <div className="stat-label" style={{ marginBottom: 14 }}>{label}</div>
            <Link to={link} className={`btn btn-sm`} style={{ marginTop: 'auto', background: 'var(--ink)', color: '#fff', textAlign: 'center' }}>
              {action} →
            </Link>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Recent Students */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Registrations</div>
            <Link to="/admin/students" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          {recent?.students?.length === 0 ? (
            <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>No recent registrations</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(recent?.students || []).map(s => (
                <div key={s._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, borderBottom: '1px solid var(--surface-2)' }}>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 500 }}>{s.name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>{s.branch} · {s.rollNo}</div>
                  </div>
                  <VerifiedBadge verified={s.isVerified} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Jobs */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Pending Job Approvals</div>
            <Link to="/admin/jobs" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          {recent?.jobs?.length === 0 ? (
            <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>No pending approvals</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(recent?.jobs || []).map(j => (
                <div key={j._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, borderBottom: '1px solid var(--surface-2)' }}>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 500 }}>{j.jobTitle}</div>
                    <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>{j.company?.companyName}</div>
                  </div>
                  <span className="badge badge-amber"><Clock size={10} /> Pending</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

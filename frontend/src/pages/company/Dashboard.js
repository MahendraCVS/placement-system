import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Users, CheckCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout, Loading, StatusBadge, VerifiedBadge } from '../../components/common';
import { companyAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

export default function CompanyDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    companyAPI.getDashboard()
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout title="Dashboard"><Loading /></DashboardLayout>;

  const { profile, jobs, applications } = data || {};

  const stats = [
    { label: 'Active Jobs',        value: jobs?.active || 0,           color: 'gold',   icon: Briefcase  },
    { label: 'Total Applications', value: applications?.total || 0,    color: 'sky',    icon: Users      },
    { label: 'Shortlisted',        value: applications?.shortlisted || 0, color: 'amber', icon: Clock   },
    { label: 'Selected',           value: applications?.selected || 0, color: 'sage',   icon: CheckCircle },
  ];

  return (
    <DashboardLayout title="Dashboard">
      {/* Company Hero */}
      <div className="profile-hero" style={{ marginBottom: 28 }}>
        <div className="profile-avatar-large" style={{ fontSize: '1.5rem' }}>
          {(user?.companyName || profile?.companyName || 'C').slice(0, 2).toUpperCase()}
        </div>
        <div className="profile-name">{user?.companyName || profile?.companyName}</div>
        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem', marginTop: 4 }}>
          {profile?.industry} · {jobs?.total || 0} jobs posted
        </p>
        <div className="profile-meta">
          <div className="profile-meta-item">
            <span className={`status-dot ${profile?.isVerified ? 'verified' : 'pending'}`} />
            {profile?.isVerified ? 'Verified Company' : 'Awaiting Verification'}
          </div>
        </div>
      </div>

      {!profile?.isVerified && (
        <div className="alert alert-warning" style={{ marginBottom: 20 }}>
          <Clock size={16} />
          Your company is pending admin verification. You can post jobs after verification.
        </div>
      )}

      <div className="stats-grid">
        {stats.map(({ label, value, color, icon: Icon }) => (
          <div key={label} className={`stat-card ${color}`}>
            <div className={`stat-icon ${color}`}><Icon size={18} /></div>
            <div className="stat-value">{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-4" style={{ marginTop: 8 }}>
        <Link to="/company/post-job" className="btn btn-gold">
          <Briefcase size={15} /> Post New Job
        </Link>
        <Link to="/company/jobs" className="btn btn-ghost">
          View All Jobs
        </Link>
      </div>
    </DashboardLayout>
  );
}

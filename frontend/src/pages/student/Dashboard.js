import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, FileCheck, Star, AlertTriangle, CheckCircle, Clock, XCircle } from 'lucide-react';
import { DashboardLayout, Loading, StatusBadge } from '../../components/common';
import { studentAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentAPI.getDashboard()
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout title="Dashboard"><Loading /></DashboardLayout>;

  const { applications, placement, opportunities, profile } = data || {};

  const stats = [
    { label: 'Eligible Jobs',   value: opportunities?.eligibleJobs   ?? 0, color: 'gold',   icon: Briefcase    },
    { label: 'Applied',         value: applications?.total            ?? 0, color: 'sky',    icon: FileCheck    },
    { label: 'Shortlisted',     value: applications?.shortlisted      ?? 0, color: 'amber',  icon: Star         },
    { label: 'Offers Received', value: placement?.totalOffers         ?? 0, color: 'sage',   icon: CheckCircle  },
  ];

  const displayName = user?.name || profile?.name || 'Student';

  return (
    <DashboardLayout title="Dashboard">
      {/* Greeting */}
      <div className="profile-hero" style={{ marginBottom: 28 }}>
        <div className="profile-avatar-large">
          {displayName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
        </div>
        <div className="profile-name">Good day, {displayName.split(' ')[0]}</div>
        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem', marginTop: 4 }}>
          {profile?.branch} · CGPA {profile?.cgpa}
        </p>
        <div className="profile-meta">
          <div className="profile-meta-item">
            <span className={`status-dot ${profile?.isVerified ? 'verified' : 'pending'}`} />
            {profile?.isVerified ? 'Account Verified' : 'Pending Verification'}
          </div>
          {profile?.resumeUploaded
            ? <div className="profile-meta-item"><CheckCircle size={14} /> Resume Uploaded</div>
            : <div className="profile-meta-item" style={{ color: '#fbbf24' }}><AlertTriangle size={14} /> No Resume</div>
          }
          {placement?.placed && (
            <div className="profile-meta-item" style={{ color: 'var(--gold-light)' }}>
              <Star size={14} /> Placed · {placement.placementType}
            </div>
          )}
        </div>
      </div>

      {/* Alerts */}
      {!profile?.isVerified && (
        <div className="alert alert-warning" style={{ marginBottom: 20 }}>
          <Clock size={16} />
          Your account is pending admin verification. You can browse jobs after verification.
        </div>
      )}
      {profile?.isVerified && !profile?.resumeUploaded && (
        <div className="alert alert-warning" style={{ marginBottom: 20 }}>
          <AlertTriangle size={16} />
          Please <Link to="/student/profile" style={{ color: 'inherit', fontWeight: 600 }}>upload your resume</Link> before applying for jobs.
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid">
        {stats.map(({ label, value, color, icon: Icon }) => (
          <div key={label} className={`stat-card ${color}`}>
            <div className={`stat-icon ${color}`}>
              <Icon size={18} />
            </div>
            <div className="stat-value">{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Two-column lower section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Application Status Breakdown */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Application Status</div>
              <div className="card-subtitle">Your job applications at a glance</div>
            </div>
            <Link to="/student/applications" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Applied',     value: applications?.applied,     icon: Clock,       color: 'var(--sky)' },
              { label: 'Shortlisted', value: applications?.shortlisted, icon: Star,        color: 'var(--amber)' },
              { label: 'Offered',     value: applications?.offered,     icon: CheckCircle, color: 'var(--sage)' },
              { label: 'Rejected',    value: applications?.rejected,    icon: XCircle,     color: 'var(--crimson)' },
            ].map(({ label, value = 0, icon: Icon, color }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--surface-2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.88rem', color: '#4b5563' }}>
                  <Icon size={15} color={color} />
                  {label}
                </div>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--ink)' }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Placement Status */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Placement Status</div>
              <div className="card-subtitle">Your current placement standing</div>
            </div>
          </div>
          {placement?.placed ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: '3rem', marginBottom: 8 }}>🎉</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--sage)' }}>Congratulations!</div>
              <div style={{ fontSize: '0.88rem', color: '#6b7280', marginTop: 6 }}>You are placed in a <strong>{placement.placementType}</strong> company</div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🎯</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--ink)' }}>Not Placed Yet</div>
              <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: 6, marginBottom: 16 }}>
                {opportunities?.eligibleJobs > 0
                  ? `You have ${opportunities.eligibleJobs} eligible job(s) waiting`
                  : 'Keep improving your profile'}
              </div>
              <Link to="/student/jobs" className="btn btn-gold btn-sm">Browse Jobs</Link>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

import React, { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout, Loading, EmptyState, StatusBadge } from '../../components/common';
import { studentAPI } from '../../services/api';
import { format } from 'date-fns';

const TABS = ['All', 'Applied', 'Shortlisted', 'Offered', 'Rejected', 'Withdrawn'];

export default function StudentApplications() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState('All');

  useEffect(() => {
    studentAPI.getApplications()
      .then(r => setData(r.data.data))
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout title="Applications"><Loading /></DashboardLayout>;

  const apps = tab === 'All' ? (data?.all || []) : (data?.categorized?.[tab.toLowerCase()] || []);

  return (
    <DashboardLayout title="My Applications">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Applications</h1>
          <p>Track all your job applications</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total',       value: data?.stats?.total || 0,       color: 'sky' },
          { label: 'Applied',     value: data?.stats?.applied || 0,     color: 'amber' },
          { label: 'Shortlisted', value: data?.stats?.shortlisted || 0, color: 'gold' },
          { label: 'Offered',     value: data?.stats?.offered || 0,     color: 'sage' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {TABS.map(t => (
          <button
            key={t}
            className={`tab-item${tab === t ? ' active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t}
            {t !== 'All' && data?.stats?.[t.toLowerCase()] > 0 && (
              <span style={{ marginLeft: 6, background: 'var(--surface-2)', padding: '1px 7px', borderRadius: 100, fontSize: '0.72rem' }}>
                {data.stats[t.toLowerCase()]}
              </span>
            )}
          </button>
        ))}
      </div>

      {apps.length === 0 ? (
        <EmptyState icon={FileText} title="No applications" description="Your applications will appear here." />
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Role</th>
                <th>Category</th>
                <th>Package</th>
                <th>Applied On</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((app, i) => {
                const job = app.job || {};
                const company = job.company || {};
                const pkg = job.package
                  ? `${(job.package.max / 100000).toFixed(1)} LPA`
                  : '—';
                return (
                  <tr key={app._id || i}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{company.companyName || '—'}</div>
                      <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>{company.industry}</div>
                    </td>
                    <td>{job.jobTitle || '—'}</td>
                    <td>
                      {job.jobCategory && (
                        <span className={`badge ${job.jobCategory === 'Dream' ? 'badge-gold' : job.jobCategory === 'Super Dream' ? 'badge-crimson' : 'badge-sage'}`}>
                          {job.jobCategory}
                        </span>
                      )}
                    </td>
                    <td style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}>{pkg}</td>
                    <td style={{ color: '#6b7280', fontSize: '0.82rem' }}>
                      {app.appliedAt ? format(new Date(app.appliedAt), 'dd MMM yyyy') : '—'}
                    </td>
                    <td><StatusBadge status={app.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}

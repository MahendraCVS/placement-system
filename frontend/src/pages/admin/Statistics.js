import React, { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { DashboardLayout, Loading } from '../../components/common';
import { adminAPI } from '../../services/api';

const COLORS = ['#c9a84c', '#4a7c59', '#3b82f6', '#d97706', '#b03a3a', '#8b5cf6'];

export default function AdminStatistics() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStatistics()
      .then(r => setStats(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout title="Statistics"><Loading /></DashboardLayout>;

  const { students, companies, jobs, placement } = stats || {};

  const branchData = (placement?.branchWise || []).map(b => ({
    name: b._id, value: b.count
  }));

  const overviewData = [
    { name: 'Total Students',    value: students?.total || 0 },
    { name: 'Verified Students', value: students?.verified || 0 },
    { name: 'Placed Students',   value: students?.placed || 0 },
    { name: 'Active Jobs',       value: jobs?.active || 0 },
    { name: 'Companies',         value: companies?.verified || 0 },
  ];

  const funnelData = [
    { name: 'Registered',    students: students?.total || 0 },
    { name: 'Verified',      students: students?.verified || 0 },
    { name: 'Applied',       students: jobs?.totalApplications || 0 },
    { name: 'Placed',        students: students?.placed || 0 },
  ];

  const topStats = [
    { label: 'Total Students',        value: students?.total,              color: 'sky' },
    { label: 'Placement %',           value: `${students?.placementPercentage || 0}%`, color: 'gold' },
    { label: 'Average Package',       value: placement?.averagePackage ? `₹${(parseFloat(placement.averagePackage)/100000).toFixed(1)} L` : 'N/A', color: 'sage' },
    { label: 'Total Applications',    value: jobs?.totalApplications,      color: 'amber' },
    { label: 'Verified Companies',    value: companies?.verified,          color: 'sky' },
    { label: 'Active Job Openings',   value: jobs?.active,                 color: 'crimson' },
  ];

  return (
    <DashboardLayout title="Placement Statistics">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Placement Statistics</h1>
          <p>Overview of placement performance across all students and companies</p>
        </div>
      </div>

      {/* Top Stats */}
      <div className="stats-grid" style={{ marginBottom: 32 }}>
        {topStats.map(({ label, value, color }) => (
          <div key={label} className={`stat-card ${color}`}>
            <div className="stat-value">{value ?? 0}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>

        {/* Branch-wise Placement Pie */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Branch-wise Placements</div>
          </div>
          {branchData.length === 0 ? (
            <p style={{ color: '#9ca3af', textAlign: 'center', padding: '32px 0' }}>No placement data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={branchData}
                  cx="50%" cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                  labelLine={false}
                >
                  {branchData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Placement Funnel Bar */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Placement Funnel</div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={funnelData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="students" fill="var(--gold)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Overview Bar Chart */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">System Overview</div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={overviewData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {overviewData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Branch Table */}
      {branchData.length > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <div className="card-title" style={{ marginBottom: 16 }}>Branch-wise Breakdown</div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Branch</th>
                  <th>Placed Students</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {branchData
                  .sort((a, b) => b.value - a.value)
                  .map((b, i) => {
                    const total = branchData.reduce((sum, x) => sum + x.value, 0);
                    const pct   = total > 0 ? ((b.value / total) * 100).toFixed(1) : 0;
                    return (
                      <tr key={b.name}>
                        <td>
                          <span className="badge" style={{ background: COLORS[i % COLORS.length] + '22', color: COLORS[i % COLORS.length] }}>
                            {b.name}
                          </span>
                        </td>
                        <td style={{ fontFamily: 'var(--font-display)', fontSize: '1rem' }}>{b.value}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ flex: 1, background: 'var(--surface-2)', borderRadius: 100, height: 6 }}>
                              <div style={{ width: `${pct}%`, background: COLORS[i % COLORS.length], height: 6, borderRadius: 100 }} />
                            </div>
                            <span style={{ fontSize: '0.82rem', color: '#6b7280' }}>{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

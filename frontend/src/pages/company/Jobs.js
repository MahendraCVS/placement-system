import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Eye, IndianRupee, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout, Loading, EmptyState, StatusBadge } from '../../components/common';
import { companyAPI } from '../../services/api';
import { format } from 'date-fns';

/* ───── Posted Jobs List ─────────────────────────── */
export function CompanyJobs() {
  const [jobs,    setJobs]    = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    companyAPI.getJobs()
      .then(r => setJobs(r.data.data))
      .catch(() => toast.error('Failed to load jobs'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout title="Posted Jobs"><Loading /></DashboardLayout>;

  return (
    <DashboardLayout title="Posted Jobs">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Posted Jobs</h1>
          <p>{jobs.length} job{jobs.length !== 1 ? 's' : ''} posted</p>
        </div>
        <Link to="/company/post-job" className="btn btn-gold">+ Post New Job</Link>
      </div>

      {jobs.length === 0 ? (
        <EmptyState icon={Users} title="No jobs posted yet" description="Post your first job to start receiving applications." action={<Link to="/company/post-job" className="btn btn-primary">Post a Job</Link>} />
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Category</th>
                <th>Package</th>
                <th>Applications</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Approval</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map(job => (
                <tr key={job._id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{job.jobTitle}</div>
                    <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>{job.jobType}</div>
                  </td>
                  <td>
                    <span className={`badge ${job.jobCategory === 'Dream' ? 'badge-gold' : job.jobCategory === 'Super Dream' ? 'badge-crimson' : 'badge-sage'}`}>
                      {job.jobCategory}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem' }}>
                    {job.package ? `${(job.package.min/100000).toFixed(1)}–${(job.package.max/100000).toFixed(1)} LPA` : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem' }}>
                      <Users size={13} color="#9ca3af" />
                      {job.totalApplications}
                    </div>
                  </td>
                  <td style={{ fontSize: '0.82rem', color: '#6b7280' }}>
                    {job.applicationDeadline ? format(new Date(job.applicationDeadline), 'dd MMM yyyy') : '—'}
                  </td>
                  <td><StatusBadge status={job.status} /></td>
                  <td>
                    <span className={`badge ${job.isApproved ? 'badge-sage' : 'badge-amber'}`}>
                      {job.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                  <td>
                    <Link to={`/company/jobs/${job._id}/applicants`} className="btn btn-ghost btn-sm">
                      <Eye size={13} /> Applicants
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}

/* ───── Applicants for a Job ─────────────────────── */
export function JobApplicants({ jobId: propJobId }) {
  // Extract jobId from URL if not passed as prop
  const urlJobId = window.location.pathname.split('/')[3];
  const jobId = propJobId || urlJobId;

  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState('all');
  const [updating, setUpdating] = useState({});

  const load = () => {
    companyAPI.getApplicants(jobId)
      .then(r => setData(r.data.data))
      .catch(() => toast.error('Failed to load applicants'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (jobId) load(); }, [jobId]);

  const updateStatus = async (studentId, status) => {
    setUpdating(u => ({ ...u, [studentId]: true }));
    try {
      await companyAPI.updateStatus(jobId, studentId, { status });
      toast.success(`Marked as ${status}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(u => ({ ...u, [studentId]: false }));
    }
  };

  if (loading) return <DashboardLayout title="Applicants"><Loading /></DashboardLayout>;

  const TABS = ['all','applied','shortlisted','rejected','offered'];
  const apps = data?.applicants?.[tab] || [];

  return (
    <DashboardLayout title="Applicants">
      <div className="page-header">
        <div className="page-header-left">
          <h1>{data?.job?.title}</h1>
          <p>{data?.job?.totalApplications} total applications</p>
        </div>
        <Link to="/company/jobs" className="btn btn-ghost">← Back to Jobs</Link>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {TABS.map(t => {
          const count = data?.applicants?.[t]?.length || 0;
          return (
            <button key={t} className={`tab-item${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)} {count > 0 && <span style={{ marginLeft: 4, background: 'var(--surface-2)', padding: '1px 7px', borderRadius: 100, fontSize: '0.72rem' }}>{count}</span>}
            </button>
          );
        })}
      </div>

      {apps.length === 0 ? (
        <EmptyState icon={Users} title="No applicants" description={`No applicants in '${tab}' status.`} />
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Roll No.</th>
                <th>Branch</th>
                <th>CGPA</th>
                <th>Skills</th>
                <th>Resume</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {apps.map(app => {
                const s = app.student || {};
                const busy = updating[s._id];
                return (
                  <tr key={app._id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{s.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>{s.email}</div>
                    </td>
                    <td style={{ fontSize: '0.82rem' }}>{s.rollNo}</td>
                    <td><span className="badge badge-neutral">{s.branch}</span></td>
                    <td style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}>{s.cgpa}</td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {(s.skills || []).slice(0, 3).map(sk => (
                          <span key={sk} className="skill-tag" style={{ fontSize: '0.7rem', padding: '1px 7px' }}>{sk}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      {s.resumeUrl
                        ? <a href={`http://localhost:5000${s.resumeUrl}`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">View</a>
                        : <span style={{ color: '#9ca3af', fontSize: '0.82rem' }}>—</span>
                      }
                    </td>
                    <td><StatusBadge status={app.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {app.status !== 'Shortlisted' && app.status !== 'Offered' && (
                          <button className="btn btn-sm" style={{ background: 'var(--amber-pale)', color: '#92400e', border: 'none', cursor: 'pointer' }}
                            onClick={() => updateStatus(s._id, 'Shortlisted')} disabled={busy}>
                            Shortlist
                          </button>
                        )}
                        {(app.status === 'Shortlisted' || app.status === 'Applied') && (
                          <button className="btn btn-sm btn-sage" onClick={() => updateStatus(s._id, 'Offered')} disabled={busy}>
                            Offer
                          </button>
                        )}
                        {app.status !== 'Rejected' && app.status !== 'Offered' && (
                          <button className="btn btn-sm btn-danger" onClick={() => updateStatus(s._id, 'Rejected')} disabled={busy}>
                            Reject
                          </button>
                        )}
                      </div>
                    </td>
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

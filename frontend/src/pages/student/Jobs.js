import React, { useEffect, useState } from 'react';
import { MapPin, IndianRupee, Calendar, Users, Briefcase, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout, Loading, EmptyState, StatusBadge } from '../../components/common';
import { studentAPI } from '../../services/api';
import { formatDistanceToNow } from 'date-fns';

const categoryLabel = (c) => c?.toLowerCase().replace(' ', '-') || 'regular';

function JobCard({ job, onApply, onWithdraw }) {
  const [busy, setBusy] = useState(false);
  const isApplied = job.hasApplied;
  const status    = job.applications?.[0]?.status;
  const pkg = job.package ? `${(job.package.min/100000).toFixed(1)}–${(job.package.max/100000).toFixed(1)} LPA` : 'N/A';
  const deadline  = job.applicationDeadline ? formatDistanceToNow(new Date(job.applicationDeadline), { addSuffix: true }) : '';

  const handleApply = async () => {
    setBusy(true);
    await onApply(job._id);
    setBusy(false);
  };

  return (
    <div className="job-card">
      <span className={`job-card-category ${categoryLabel(job.jobCategory)}`}>
        {job.jobCategory}
      </span>

      <div className="job-company-name">{job.company?.companyName}</div>
      <div className="job-title">{job.jobTitle}</div>

      <div className="job-meta">
        {job.location?.city && (
          <span className="job-meta-item"><MapPin size={12} /> {job.location.city}</span>
        )}
        <span className="job-meta-item"><IndianRupee size={12} /> {pkg}</span>
        <span className="job-meta-item"><Users size={12} /> Min CGPA: {job.eligibility?.minCgpa}</span>
        <span className="job-meta-item"><Calendar size={12} /> {deadline}</span>
      </div>

      {job.requiredSkills?.length > 0 && (
        <div className="job-skills">
          {job.requiredSkills.slice(0, 4).map(s => (
            <span key={s} className="skill-tag">{s}</span>
          ))}
          {job.requiredSkills.length > 4 && (
            <span className="skill-tag">+{job.requiredSkills.length - 4}</span>
          )}
        </div>
      )}

      <div className="job-card-footer">
        <span className="job-package">{pkg}</span>
        <div style={{ display: 'flex', gap: 8 }}>
          {isApplied ? (
            <>
              {status && <StatusBadge status={status} />}
              {status === 'Applied' && (
                <button className="btn btn-ghost btn-sm" onClick={() => onWithdraw(job._id)} disabled={busy}>
                  Withdraw
                </button>
              )}
            </>
          ) : (
            <button
              className="btn btn-gold btn-sm"
              onClick={handleApply}
              disabled={busy}
            >
              {busy ? '…' : <><Briefcase size={13} /> Apply</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function StudentJobs() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState('eligible');
  const [search,  setSearch]  = useState('');

  const load = () => {
    setLoading(true);
    studentAPI.getEligibleJobs()
      .then(r => setData(r.data.data))
      .catch(() => toast.error('Could not load jobs'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const applyForJob = async (jobId) => {
    try {
      await studentAPI.applyForJob(jobId);
      toast.success('Application submitted!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed');
    }
  };

  const withdrawJob = async (jobId) => {
    try {
      await studentAPI.withdrawJob(jobId);
      toast.success('Application withdrawn');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to withdraw');
    }
  };

  if (loading) return <DashboardLayout title="Browse Jobs"><Loading /></DashboardLayout>;

  const all       = tab === 'eligible' ? (data?.eligibleJobs || []) : (data?.ineligibleJobs || []);
  const filtered  = all.filter(j =>
    j.company?.companyName?.toLowerCase().includes(search.toLowerCase()) ||
    j.jobTitle?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout title="Browse Jobs">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Job Openings</h1>
          <p>{data?.stats?.eligible} jobs match your profile</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab-item${tab === 'eligible' ? ' active' : ''}`} onClick={() => setTab('eligible')}>
          Eligible ({data?.stats?.eligible || 0})
        </button>
        <button className={`tab-item${tab === 'ineligible' ? ' active' : ''}`} onClick={() => setTab('ineligible')}>
          Not Eligible ({data?.stats?.ineligible || 0})
        </button>
      </div>

      {/* Search */}
      <div className="filter-bar">
        <div className="search-input-wrap">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            placeholder="Search company or role…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs found"
          description={tab === 'eligible' ? 'No eligible jobs right now. Check back soon.' : 'All listed jobs match your profile!'}
        />
      ) : (
        <div className="job-grid">
          {filtered.map(job => (
            <JobCard key={job._id} job={job} onApply={applyForJob} onWithdraw={withdrawJob} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

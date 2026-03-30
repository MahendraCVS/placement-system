import React, { useEffect, useState } from 'react';
import { Search, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout, Loading, EmptyState, VerifiedBadge } from '../../components/common';
import { adminAPI } from '../../services/api';

/* ───── Admin Companies ──────────────────────────── */
export function AdminCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [filter,    setFilter]    = useState('all');
  const [busy,      setBusy]      = useState({});

  const load = (params = {}) => {
    setLoading(true);
    adminAPI.getCompanies(params)
      .then(r => setCompanies(r.data.data))
      .catch(() => toast.error('Failed to load companies'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const p = {};
    if (filter === 'pending')  p.verified = 'false';
    if (filter === 'verified') p.verified = 'true';
    if (search) p.search = search;
    load(p);
  }, [filter, search]);

  const handleVerify = async (id) => {
    setBusy(b => ({ ...b, [id]: true }));
    try {
      await adminAPI.verifyCompany(id);
      toast.success('Company verified!');
      setCompanies(c => c.map(co => co._id === id ? { ...co, isVerified: true } : co));
    } catch { toast.error('Verification failed'); }
    finally { setBusy(b => ({ ...b, [id]: false })); }
  };

  return (
    <DashboardLayout title="Companies">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Companies</h1>
          <p>{companies.length} compan{companies.length !== 1 ? 'ies' : 'y'} found</p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search className="search-icon" />
          <input placeholder="Search company name or email…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {['all','pending','verified'].map(f => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <Loading /> : companies.length === 0 ? (
        <EmptyState icon={Search} title="No companies found" />
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Industry</th>
                <th>Contact</th>
                <th>Jobs Posted</th>
                <th>Total Hires</th>
                <th>Verification</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {companies.map(c => (
                <tr key={c._id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{c.companyName}</div>
                    <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>{c.email}</div>
                  </td>
                  <td><span className="badge badge-sky">{c.industry}</span></td>
                  <td>
                    {c.contactPerson?.name
                      ? <div>
                          <div style={{ fontSize: '0.85rem' }}>{c.contactPerson.name}</div>
                          <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{c.contactPerson.phone}</div>
                        </div>
                      : <span style={{ color: '#9ca3af' }}>—</span>
                    }
                  </td>
                  <td style={{ textAlign: 'center' }}>{c.jobsPosted?.length || 0}</td>
                  <td style={{ textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}>{c.totalHires || 0}</td>
                  <td><VerifiedBadge verified={c.isVerified} /></td>
                  <td>
                    {!c.isVerified && (
                      <button className="btn btn-sm btn-sage" onClick={() => handleVerify(c._id)} disabled={busy[c._id]}>
                        <CheckCircle size={12} /> Verify
                      </button>
                    )}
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

/* ───── Admin Jobs ───────────────────────────────── */
export function AdminJobs() {
  const [jobs,    setJobs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('all');
  const [busy,    setBusy]    = useState({});

  const load = (params = {}) => {
    setLoading(true);
    adminAPI.getJobs(params)
      .then(r => setJobs(r.data.data))
      .catch(() => toast.error('Failed to load jobs'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const p = {};
    if (filter === 'pending')  p.approved = 'false';
    if (filter === 'approved') p.approved = 'true';
    load(p);
  }, [filter]);

  const handleApprove = async (id) => {
    setBusy(b => ({ ...b, [id]: true }));
    try {
      await adminAPI.approveJob(id);
      toast.success('Job approved!');
      setJobs(j => j.map(jo => jo._id === id ? { ...jo, isApproved: true } : jo));
    } catch { toast.error('Approval failed'); }
    finally { setBusy(b => ({ ...b, [id]: false })); }
  };

  return (
    <DashboardLayout title="Job Postings">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Job Postings</h1>
          <p>{jobs.length} job{jobs.length !== 1 ? 's' : ''} found</p>
        </div>
      </div>

      <div className="filter-bar">
        {['all','pending','approved'].map(f => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <Loading /> : jobs.length === 0 ? (
        <EmptyState icon={Search} title="No jobs found" />
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Category</th>
                <th>Package</th>
                <th>Min CGPA</th>
                <th>Branches</th>
                <th>Deadline</th>
                <th>Applications</th>
                <th>Approval</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map(j => (
                <tr key={j._id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{j.jobTitle}</div>
                    <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{j.jobType}</div>
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>{j.company?.companyName}</td>
                  <td>
                    <span className={`badge ${j.jobCategory === 'Dream' ? 'badge-gold' : j.jobCategory === 'Super Dream' ? 'badge-crimson' : 'badge-sage'}`}>
                      {j.jobCategory}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem' }}>
                    {j.package ? `${(j.package.min/100000).toFixed(1)}–${(j.package.max/100000).toFixed(1)} LPA` : '—'}
                  </td>
                  <td>{j.eligibility?.minCgpa || 0}</td>
                  <td style={{ fontSize: '0.75rem', maxWidth: 140 }}>
                    {(j.eligibility?.branchesAllowed || []).join(', ')}
                  </td>
                  <td style={{ fontSize: '0.78rem', color: '#6b7280' }}>
                    {j.applicationDeadline ? new Date(j.applicationDeadline).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td style={{ textAlign: 'center' }}>{j.totalApplications}</td>
                  <td>
                    <span className={`badge ${j.isApproved ? 'badge-sage' : 'badge-amber'}`}>
                      {j.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                  <td>
                    {!j.isApproved && (
                      <button className="btn btn-sm btn-sage" onClick={() => handleApprove(j._id)} disabled={busy[j._id]}>
                        <CheckCircle size={12} /> Approve
                      </button>
                    )}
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

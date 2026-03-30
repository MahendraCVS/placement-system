import React, { useEffect, useState } from 'react';
import { Search, CheckCircle, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout, Loading, EmptyState, VerifiedBadge, ConfirmModal } from '../../components/common';
import { adminAPI } from '../../services/api';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [filter,   setFilter]   = useState('all');   // all | pending | verified | placed
  const [confirm,  setConfirm]  = useState(null);    // { type, id, name }
  const [busy,     setBusy]     = useState({});

  const load = (params = {}) => {
    setLoading(true);
    adminAPI.getStudents(params)
      .then(r => setStudents(r.data.data))
      .catch(() => toast.error('Failed to load students'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const params = {};
    if (filter === 'pending')  params.verified = 'false';
    if (filter === 'verified') params.verified = 'true';
    if (filter === 'placed')   params.placed   = 'true';
    if (search) params.search = search;
    load(params);
  }, [filter, search]);

  const handleVerify = async (id) => {
    setBusy(b => ({ ...b, [id]: true }));
    try {
      await adminAPI.verifyStudent(id);
      toast.success('Student verified!');
      setStudents(s => s.map(st => st._id === id ? { ...st, isVerified: true } : st));
    } catch { toast.error('Verification failed'); }
    finally { setBusy(b => ({ ...b, [id]: false })); }
  };

  const handleFreeze = async (id, reason) => {
    setBusy(b => ({ ...b, [id]: true }));
    try {
      await adminAPI.freezeStudent(id, { reason: reason || 'Frozen by admin' });
      toast.success('Account frozen');
      setStudents(s => s.map(st => st._id === id ? { ...st, isFrozen: true } : st));
    } catch { toast.error('Failed to freeze account'); }
    finally { setBusy(b => ({ ...b, [id]: false })); setConfirm(null); }
  };

  const FILTERS = [
    { key: 'all',      label: 'All Students' },
    { key: 'pending',  label: 'Pending' },
    { key: 'verified', label: 'Verified' },
    { key: 'placed',   label: 'Placed' },
  ];

  return (
    <DashboardLayout title="Students">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Students</h1>
          <p>{students.length} student{students.length !== 1 ? 's' : ''} found</p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search className="search-icon" />
          <input placeholder="Search name, email, roll no…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {FILTERS.map(f => (
          <button
            key={f.key}
            className={`btn btn-sm ${filter === f.key ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? <Loading /> : students.length === 0 ? (
        <EmptyState icon={Search} title="No students found" description="Try adjusting your search or filter." />
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Roll No.</th>
                <th>Branch</th>
                <th>CGPA</th>
                <th>Phone</th>
                <th>Verification</th>
                <th>Placement</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s._id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{s.name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>{s.email}</div>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>{s.rollNo}</td>
                  <td><span className="badge badge-neutral">{s.branch}</span></td>
                  <td style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}>{s.cgpa}</td>
                  <td style={{ fontSize: '0.82rem', color: '#6b7280' }}>{s.phone || '—'}</td>
                  <td><VerifiedBadge verified={s.isVerified} /></td>
                  <td>
                    <span className={`badge ${s.placed ? 'badge-gold' : 'badge-neutral'}`}>
                      {s.placed ? `Placed · ${s.placementType || ''}` : 'Not Placed'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {!s.isVerified && (
                        <button
                          className="btn btn-sm btn-sage"
                          onClick={() => handleVerify(s._id)}
                          disabled={busy[s._id]}
                        >
                          <CheckCircle size={12} /> Verify
                        </button>
                      )}
                      {!s.isFrozen && (
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => setConfirm({ type: 'freeze', id: s._id, name: s.name })}
                          disabled={busy[s._id]}
                        >
                          <Lock size={12} /> Freeze
                        </button>
                      )}
                      {s.isFrozen && <span className="badge badge-crimson">Frozen</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!confirm}
        title="Freeze Account"
        message={`Are you sure you want to freeze ${confirm?.name}'s account? They will not be able to login.`}
        onConfirm={() => handleFreeze(confirm?.id)}
        onClose={() => setConfirm(null)}
        danger
      />
    </DashboardLayout>
  );
}

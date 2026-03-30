import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../../components/common';
import { companyAPI } from '../../services/api';

const BRANCHES = ['CSE','IT','ECE','EEE','MECH','CIVIL','AI&ML','DS','CYBER','ALL'];

const init = {
  jobTitle: '', jobType: 'Full-time', jobCategory: 'Regular',
  description: '',
  locationCity: '', locationState: '', isRemote: false,
  packageMin: '', packageMax: '',
  minCgpa: '0', minTenthMarks: '', minTwelfthMarks: '',
  branchesAllowed: ['ALL'], allowBacklogs: false,
  requiredSkills: [], preferredSkills: [],
  applicationDeadline: '',
};

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm]     = useState(init);
  const [skillIn, setSkillIn] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const toggleBranch = (b) => {
    if (b === 'ALL') { set('branchesAllowed', ['ALL']); return; }
    const next = form.branchesAllowed.filter(x => x !== 'ALL');
    set('branchesAllowed', next.includes(b) ? next.filter(x => x !== b) : [...next, b]);
  };

  const addSkill = (type) => {
    const sk = skillIn.trim();
    if (!sk) return;
    if (!form[type].includes(sk)) setForm(p => ({ ...p, [type]: [...p[type], sk] }));
    setSkillIn('');
  };

  const removeSkill = (type, sk) => setForm(p => ({ ...p, [type]: p[type].filter(s => s !== sk) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.jobTitle || !form.description || !form.applicationDeadline || !form.packageMin || !form.packageMax) {
      return toast.error('Fill all required fields');
    }
    setLoading(true);
    try {
      await companyAPI.postJob({
        jobTitle: form.jobTitle, jobType: form.jobType, jobCategory: form.jobCategory,
        description: form.description,
        location: { city: form.locationCity, state: form.locationState, isRemote: form.isRemote },
        package: { min: parseFloat(form.packageMin), max: parseFloat(form.packageMax), currency: 'INR' },
        eligibility: {
          minCgpa: parseFloat(form.minCgpa) || 0,
          branchesAllowed: form.branchesAllowed,
          minTenthMarks: parseFloat(form.minTenthMarks) || undefined,
          minTwelfthMarks: parseFloat(form.minTwelfthMarks) || undefined,
          allowBacklogs: form.allowBacklogs,
        },
        requiredSkills: form.requiredSkills,
        preferredSkills: form.preferredSkills,
        applicationDeadline: form.applicationDeadline,
      });
      toast.success('Job posted! Awaiting admin approval.');
      navigate('/company/jobs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job');
    } finally { setLoading(false); }
  };

  return (
    <DashboardLayout title="Post a Job">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Post a Job</h1>
          <p>Fill in the details below. The job will go live after admin approval.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ maxWidth: 820 }}>

        {/* Basic Info */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-title" style={{ marginBottom: 20 }}>Job Details</div>
          <div className="form-group">
            <label className="form-label">Job Title *</label>
            <input className="form-input" placeholder="e.g. Software Engineer" value={form.jobTitle} onChange={e => set('jobTitle', e.target.value)} />
          </div>
          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">Job Type</label>
              <select className="form-select" value={form.jobType} onChange={e => set('jobType', e.target.value)}>
                {['Full-time','Internship','Part-time','Contract'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-select" value={form.jobCategory} onChange={e => set('jobCategory', e.target.value)}>
                {['Regular','Dream','Super Dream'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Deadline *</label>
              <input className="form-input" type="date" value={form.applicationDeadline} onChange={e => set('applicationDeadline', e.target.value)} min={new Date().toISOString().split('T')[0]} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Job Description *</label>
            <textarea className="form-textarea" placeholder="Describe the role, responsibilities, and company culture…" rows={5} value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" placeholder="Bangalore" value={form.locationCity} onChange={e => set('locationCity', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input className="form-input" placeholder="Karnataka" value={form.locationState} onChange={e => set('locationState', e.target.value)} />
            </div>
            <div className="form-group" style={{ display: 'flex', alignItems: 'center', paddingTop: 26 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.88rem' }}>
                <input type="checkbox" checked={form.isRemote} onChange={e => set('isRemote', e.target.checked)} />
                Remote / Hybrid
              </label>
            </div>
          </div>
        </div>

        {/* Package */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-title" style={{ marginBottom: 20 }}>Compensation (₹ per year)</div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Minimum CTC *</label>
              <input className="form-input" type="number" placeholder="600000" value={form.packageMin} onChange={e => set('packageMin', e.target.value)} />
              <span className="form-hint">e.g. 600000 = 6 LPA</span>
            </div>
            <div className="form-group">
              <label className="form-label">Maximum CTC *</label>
              <input className="form-input" type="number" placeholder="800000" value={form.packageMax} onChange={e => set('packageMax', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Eligibility */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-title" style={{ marginBottom: 20 }}>Eligibility Criteria</div>
          <div className="form-grid-3">
            <div className="form-group">
              <label className="form-label">Min CGPA</label>
              <input className="form-input" type="number" step="0.1" min="0" max="10" value={form.minCgpa} onChange={e => set('minCgpa', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Min 10th %</label>
              <input className="form-input" type="number" placeholder="75" value={form.minTenthMarks} onChange={e => set('minTenthMarks', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Min 12th %</label>
              <input className="form-input" type="number" placeholder="75" value={form.minTwelfthMarks} onChange={e => set('minTwelfthMarks', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Allowed Branches</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
              {BRANCHES.map(b => (
                <button
                  key={b} type="button"
                  onClick={() => toggleBranch(b)}
                  className={`badge ${form.branchesAllowed.includes(b) ? 'badge-sage' : 'badge-neutral'}`}
                  style={{ cursor: 'pointer', border: 'none' }}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.88rem' }}>
              <input type="checkbox" checked={form.allowBacklogs} onChange={e => set('allowBacklogs', e.target.checked)} />
              Allow students with backlogs
            </label>
          </div>
        </div>

        {/* Skills */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-title" style={{ marginBottom: 20 }}>Skills</div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input className="form-input" placeholder="Add a required skill…" value={skillIn}
              onChange={e => setSkillIn(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill('requiredSkills'))}
              style={{ flex: 1 }} />
            <button type="button" className="btn btn-ghost" onClick={() => addSkill('requiredSkills')}>
              <Plus size={14} /> Required
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => addSkill('preferredSkills')}>
              <Plus size={14} /> Preferred
            </button>
          </div>
          {form.requiredSkills.length > 0 && (
            <div>
              <span className="form-label">Required</span>
              <div className="job-skills" style={{ marginTop: 6 }}>
                {form.requiredSkills.map(sk => (
                  <span key={sk} className="skill-tag" style={{ display:'inline-flex', alignItems:'center', gap:5 }}>
                    {sk} <X size={10} style={{ cursor:'pointer' }} onClick={() => removeSkill('requiredSkills', sk)} />
                  </span>
                ))}
              </div>
            </div>
          )}
          {form.preferredSkills.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <span className="form-label">Preferred</span>
              <div className="job-skills" style={{ marginTop: 6 }}>
                {form.preferredSkills.map(sk => (
                  <span key={sk} className="skill-tag" style={{ display:'inline-flex', alignItems:'center', gap:5 }}>
                    {sk} <X size={10} style={{ cursor:'pointer' }} onClick={() => removeSkill('preferredSkills', sk)} />
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Posting…' : 'Post Job'}
          </button>
          <button type="button" className="btn btn-ghost btn-lg" onClick={() => navigate('/company/jobs')}>
            Cancel
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}

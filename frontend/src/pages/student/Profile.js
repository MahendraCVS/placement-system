import React, { useEffect, useState } from 'react';
import { Upload, Plus, X, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout, Loading } from '../../components/common';
import { studentAPI } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

const BRANCHES = ['CSE','IT','ECE','EEE','MECH','CIVIL','AI&ML','DS','CYBER'];

export default function StudentProfile() {
  const { updateUser } = useAuth();
  const [profile,  setProfile]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [form, setForm] = useState({
    name: '', phone: '', cgpa: '', semester: '', branch: '',
    tenthMarks: '', twelfthMarks: '', skills: []
  });

  useEffect(() => {
    studentAPI.getProfile().then(r => {
      const p = r.data.data;
      setProfile(p);
      setForm({
        name: p.name || '', phone: p.phone || '', cgpa: p.cgpa || '',
        semester: p.semester || '', branch: p.branch || '',
        tenthMarks: p.tenthMarks || '', twelfthMarks: p.twelfthMarks || '',
        skills: p.skills || []
      });
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await studentAPI.updateProfile({
        ...form,
        cgpa:         parseFloat(form.cgpa)     || undefined,
        semester:     parseInt(form.semester)   || undefined,
        tenthMarks:   parseFloat(form.tenthMarks)   || undefined,
        twelfthMarks: parseFloat(form.twelfthMarks) || undefined,
      });
      updateUser(data.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') return toast.error('Only PDF files allowed');
    const fd = new FormData();
    fd.append('resume', file);
    try {
      await studentAPI.uploadResume(fd);
      toast.success('Resume uploaded!');
      setProfile(p => ({ ...p, resumeUrl: 'uploaded' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  const addSkill = () => {
    const sk = skillInput.trim();
    if (!sk || form.skills.includes(sk)) return;
    setForm(p => ({ ...p, skills: [...p.skills, sk] }));
    setSkillInput('');
  };

  const removeSkill = (sk) => setForm(p => ({ ...p, skills: p.skills.filter(s => s !== sk) }));

  if (loading) return <DashboardLayout title="Profile"><Loading /></DashboardLayout>;

  return (
    <DashboardLayout title="My Profile">
      <div className="page-header">
        <div className="page-header-left">
          <h1>My Profile</h1>
          <p>Keep your information up to date to get matched with the right jobs</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          <Save size={15} />{saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, alignItems: 'start' }}>
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Personal Info */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 20 }}>Personal Information</div>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" value={form.phone} onChange={e => setForm(p => ({...p, phone: e.target.value}))} placeholder="10-digit number" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" value={profile?.email || ''} disabled style={{ background: 'var(--surface)', cursor: 'not-allowed' }} />
              <span className="form-hint">Email cannot be changed</span>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Roll Number</label>
                <input className="form-input" value={profile?.rollNo || ''} disabled style={{ background: 'var(--surface)', cursor: 'not-allowed' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Branch</label>
                <select className="form-select" value={form.branch} onChange={e => setForm(p => ({...p, branch: e.target.value}))}>
                  {BRANCHES.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Academic Info */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 20 }}>Academic Details</div>
            <div className="form-grid-3">
              <div className="form-group">
                <label className="form-label">CGPA</label>
                <input className="form-input" type="number" step="0.01" min="0" max="10" value={form.cgpa} onChange={e => setForm(p => ({...p, cgpa: e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Semester</label>
                <input className="form-input" type="number" min="1" max="8" value={form.semester} onChange={e => setForm(p => ({...p, semester: e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">10th %</label>
                <input className="form-input" type="number" min="0" max="100" value={form.tenthMarks} onChange={e => setForm(p => ({...p, tenthMarks: e.target.value}))} />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">12th %</label>
                <input className="form-input" type="number" min="0" max="100" value={form.twelfthMarks} onChange={e => setForm(p => ({...p, twelfthMarks: e.target.value}))} />
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 20 }}>Skills</div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <input
                className="form-input"
                placeholder="e.g. JavaScript, React, Python…"
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                style={{ flex: 1 }}
              />
              <button className="btn btn-ghost" onClick={addSkill}><Plus size={15} /></button>
            </div>
            <div className="job-skills">
              {form.skills.map(sk => (
                <span key={sk} className="skill-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {sk}
                  <button onClick={() => removeSkill(sk)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex', padding: 0 }}>
                    <X size={11} />
                  </button>
                </span>
              ))}
              {form.skills.length === 0 && <span style={{ fontSize: '0.82rem', color: '#9ca3af' }}>No skills added yet</span>}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Resume Upload */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Resume</div>
            <label style={{ cursor: 'pointer', display: 'block' }}>
              <input type="file" accept=".pdf" style={{ display: 'none' }} onChange={handleResumeUpload} />
              <div style={{
                border: '2px dashed var(--surface-3)',
                borderRadius: 'var(--radius-md)',
                padding: '32px 20px',
                textAlign: 'center',
                transition: 'border-color 0.15s',
              }}>
                <Upload size={28} color="var(--gold)" style={{ marginBottom: 10 }} />
                <div style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--ink)' }}>
                  {profile?.resumeUrl ? '✅ Resume Uploaded' : 'Click to upload resume'}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#9ca3af', marginTop: 4 }}>PDF only, max 5MB</div>
              </div>
            </label>
          </div>

          {/* Account Status */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Account Status</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem' }}>
                <span style={{ color: '#6b7280' }}>Verification</span>
                <span className={`badge ${profile?.isVerified ? 'badge-sage' : 'badge-amber'}`}>
                  {profile?.isVerified ? 'Verified' : 'Pending'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem' }}>
                <span style={{ color: '#6b7280' }}>Placement</span>
                <span className={`badge ${profile?.placed ? 'badge-gold' : 'badge-neutral'}`}>
                  {profile?.placed ? `Placed · ${profile.placementType}` : 'Not Placed'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem' }}>
                <span style={{ color: '#6b7280' }}>Account</span>
                <span className={`badge ${profile?.isFrozen ? 'badge-crimson' : 'badge-sage'}`}>
                  {profile?.isFrozen ? 'Frozen' : 'Active'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

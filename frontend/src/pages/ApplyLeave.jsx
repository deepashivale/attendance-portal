import { useState, useEffect } from 'react';
import api from '../api';
import Navbar from './Navbar';

export default function ApplyLeave() {
  const [types,    setTypes]    = useState([]);
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ leave_type_id: '', start_date: '', end_date: '', reason: '' });
  const [message, setMessage]  = useState('');

  useEffect(() => {
    api.get('/leave/types').then(r => setTypes(r.data));
    api.get('/leave/my').then(r => setRequests(r.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leave/apply', form);
      setMessage('Leave request submitted successfully!');
      setForm({ leave_type_id: '', start_date: '', end_date: '', reason: '' });
      const r = await api.get('/leave/my');
      setRequests(r.data);
    } catch (e) {
      setMessage(e.response?.data?.message || 'Something went wrong');
    }
  };

  const statusColor = s => s === 'approved' ? '#065f46' : s === 'rejected' ? '#991b1b' : '#92400e';
  const statusBg    = s => s === 'approved' ? '#d1fae5'  : s === 'rejected' ? '#fee2e2'  : '#fef3c7';

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
      <Navbar />
      <div style={{ maxWidth: 700, margin: '0 auto', padding: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>Apply for Leave</h2>

        <div style={styles.card}>
          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Leave Type</label>
              <select style={styles.input} value={form.leave_type_id} onChange={e => setForm({...form, leave_type_id: e.target.value})} required>
                <option value="">Select type</option>
                {types.map(t => <option key={t.id} value={t.id}>{t.name} (quota: {t.quota} days)</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={styles.field}>
                <label style={styles.label}>Start Date</label>
                <input style={styles.input} type="date" value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>End Date</label>
                <input style={styles.input} type="date" value={form.end_date} onChange={e => setForm({...form, end_date: e.target.value})} required />
              </div>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Reason</label>
              <textarea style={{ ...styles.input, height: 80, resize: 'vertical' }} value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} required />
            </div>
            {message && <p style={{ color: '#1D9E75', fontSize: 13, marginBottom: 12 }}>{message}</p>}
            <button type="submit" style={styles.btn}>Submit Request</button>
          </form>
        </div>

        <h3 style={{ fontSize: 16, fontWeight: 600, marginTop: 32, marginBottom: 12 }}>My Leave Requests</h3>
        {requests.map(r => (
          <div key={r.id} style={styles.requestCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ margin: '0 0 4px', fontWeight: 500 }}>{r.LeaveType?.name}</p>
                <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>{r.start_date} → {r.end_date}</p>
                <p style={{ margin: '4px 0 0', fontSize: 13 }}>{r.reason}</p>
              </div>
              <span style={{ ...styles.badge, color: statusColor(r.status), background: statusBg(r.status) }}>
                {r.status}
              </span>
            </div>
            {r.remark && (
              <p style={{ margin: '8px 0 0', fontSize: 13, color: '#374151', borderTop: '1px solid #f3f4f6', paddingTop: 8 }}>
                Manager remark: {r.remark}
              </p>
            )}
          </div>
        ))}
        {requests.length === 0 && <p style={{ color: '#9ca3af', fontSize: 14 }}>No leave requests yet.</p>}
      </div>
    </div>
  );
}

const styles = {
  card:        { background: '#fff', padding: 24, borderRadius: 10, border: '1px solid #e5e7eb', marginBottom: 16 },
  field:       { marginBottom: 16 },
  label:       { display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: '#374151' },
  input:       { width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' },
  btn:         { padding: '10px 24px', background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer' },
  requestCard: { background: '#fff', padding: 16, borderRadius: 10, border: '1px solid #e5e7eb', marginBottom: 10 },
  badge:       { padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500 },
};
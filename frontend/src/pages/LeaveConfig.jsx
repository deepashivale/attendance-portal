import { useState, useEffect } from 'react';
import api from '../api';
import Navbar from './Navbar';

export default function LeaveConfig() {
  const [types,   setTypes]   = useState([]);
  const [form, setForm] = useState({ name: '', quota: '' });
  const [message, setMessage] = useState('');

  const load = () => api.get('/leave/types').then(r => setTypes(r.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leave/types', form);
      setMessage('Leave type added!');
      setForm({ name: '', quota: '' });
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || 'Error');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
      <Navbar />
      <div style={{ maxWidth: 560, margin: '0 auto', padding: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>Leave Types</h2>

        <div style={styles.card}>
          <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>Add New Leave Type</h3>
          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Leave Type Name</label>
              <input style={styles.input} placeholder="e.g. Casual Leave" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Annual Quota (days)</label>
              <input style={styles.input} type="number" min="1" value={form.quota} onChange={e => setForm({...form, quota: e.target.value})} required />
            </div>
            {message && <p style={{ color: '#1D9E75', fontSize: 13 }}>{message}</p>}
            <button type="submit" style={styles.btn}>Add Leave Type</button>
          </form>
        </div>

        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Existing Leave Types</h3>
        {types.map(t => (
          <div key={t.id} style={styles.row}>
            <span style={{ fontWeight: 500 }}>{t.name}</span>
            <span style={styles.quota}>{t.quota} days / year</span>
          </div>
        ))}
        {types.length === 0 && <p style={{ color: '#9ca3af', fontSize: 14 }}>No leave types configured yet.</p>}
      </div>
    </div>
  );
}

const styles = {
  card:  { background: '#fff', padding: 24, borderRadius: 10, border: '1px solid #e5e7eb', marginBottom: 24 },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: '#374151' },
  input: { width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' },
  btn:   { padding: '10px 24px', background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer' },
  row:   { background: '#fff', padding: '14px 16px', borderRadius: 10, border: '1px solid #e5e7eb', marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  quota: { fontSize: 13, color: '#6b7280', background: '#f3f4f6', padding: '4px 10px', borderRadius: 20 },
};
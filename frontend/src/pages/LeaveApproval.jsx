import { useState, useEffect } from 'react';
import api from '../api';
import Navbar from './Navbar';

export default function LeaveApproval() {
  const [requests, setRequests] = useState([]);
  const [remark, setRemark]     = useState({});
  const [message, setMessage]   = useState('');

  useEffect(() => {
    api.get('/leave/pending').then(r => setRequests(r.data));
  }, []);

  const action = async (id, status) => {
    if (!remark[id]?.trim()) return setMessage('Please enter a remark before actioning.');
    try {
      await api.put(`/leave/action/${id}`, { status, remark: remark[id] });
      setRequests(prev => prev.filter(r => r.id !== id));
      setMessage(`Request ${status} successfully.`);
    } catch (e) {
      setMessage(e.response?.data?.message || 'Error');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
      <Navbar />
      <div style={{ maxWidth: 700, margin: '0 auto', padding: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>Pending Leave Requests</h2>
        {message && <p style={{ color: '#1D9E75', marginBottom: 16 }}>{message}</p>}
        {requests.length === 0 && <p style={{ color: '#9ca3af' }}>No pending requests.</p>}
        {requests.map(r => (
          <div key={r.id} style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <p style={{ margin: 0, fontWeight: 600 }}>{r.requester?.name}</p>
              <span style={{ fontSize: 13, color: '#6b7280' }}>{r.LeaveType?.name}</span>
            </div>
            <p style={{ margin: '0 0 4px', fontSize: 13, color: '#374151' }}>{r.start_date} → {r.end_date}</p>
            <p style={{ margin: '0 0 12px', fontSize: 13 }}>{r.reason}</p>
            <textarea
              placeholder="Enter remark (required)"
              style={styles.textarea}
              value={remark[r.id] || ''}
              onChange={e => setRemark(prev => ({ ...prev, [r.id]: e.target.value }))}
            />
            <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
              <button onClick={() => action(r.id, 'approved')} style={{ ...styles.btn, background: '#1D9E75' }}>Approve</button>
              <button onClick={() => action(r.id, 'rejected')} style={{ ...styles.btn, background: '#E24B4A' }}>Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  card:     { background: '#fff', padding: 20, borderRadius: 10, border: '1px solid #e5e7eb', marginBottom: 16 },
  textarea: { width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 13, boxSizing: 'border-box', height: 70, resize: 'vertical' },
  btn:      { padding: '8px 20px', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer' },
};
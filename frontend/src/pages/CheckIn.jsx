import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import Navbar from './Navbar';

export default function CheckIn() {
  const { user } = useAuth();
  const [record, setRecord]   = useState(undefined);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/attendance/today')
      .then(r => setRecord(r.data))
      .catch(() => setRecord(null));
  }, []);

  const handleCheckIn = async () => {
    try {
      const r = await api.post('/attendance/checkin');
      setRecord(r.data);
      setMessage('Checked in successfully!');
    } catch (e) {
      setMessage(e.response?.data?.message || 'Something went wrong');
    }
  };

  const handleCheckOut = async () => {
    try {
      const r = await api.post('/attendance/checkout');
      setRecord(r.data);
      setMessage('Checked out successfully!');
    } catch (e) {
      setMessage(e.response?.data?.message || 'Something went wrong');
    }
  };

  const fmt = t => t ? new Date(t).toLocaleTimeString() : '—';

  if (record === undefined) return <div style={styles.page}><Navbar /><p style={{padding:24}}>Loading...</p></div>;

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.container}>
        <h2 style={styles.heading}>Attendance — {new Date().toDateString()}</h2>

        <div style={styles.grid}>
          <div style={styles.box}>
            <p style={styles.boxLabel}>Check-in time</p>
            <p style={styles.boxValue}>{fmt(record?.check_in_time)}</p>
          </div>
          <div style={styles.box}>
            <p style={styles.boxLabel}>Check-out time</p>
            <p style={styles.boxValue}>{fmt(record?.check_out_time)}</p>
          </div>
        </div>

        {record?.total_hours && (
          <div style={styles.hoursBox}>
            <span style={styles.boxLabel}>Total hours worked</span>
            <span style={{ fontWeight: 600, fontSize: 16 }}>{record.total_hours} hrs</span>
          </div>
        )}

        <div style={{ marginTop: 24 }}>
          {!record && (
            <button onClick={handleCheckIn} style={{ ...styles.btn, background: '#1D9E75' }}>
              Check In
            </button>
          )}
          {record && !record.check_out_time && (
            <button onClick={handleCheckOut} style={{ ...styles.btn, background: '#E24B4A' }}>
              Check Out
            </button>
          )}
          {record?.check_out_time && (
            <div style={styles.doneBox}>
              Attendance complete for today
            </div>
          )}
        </div>

        {message && <p style={styles.message}>{message}</p>}
      </div>
    </div>
  );
}

const styles = {
  page:      { minHeight: '100vh', background: '#f3f4f6' },
  container: { maxWidth: 520, margin: '0 auto', padding: 24 },
  heading:   { fontSize: 20, fontWeight: 600, marginBottom: 20 },
  grid:      { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 },
  box:       { background: '#fff', padding: 16, borderRadius: 10, border: '1px solid #e5e7eb' },
  boxLabel:  { margin: '0 0 6px', fontSize: 12, color: '#6b7280' },
  boxValue:  { margin: 0, fontSize: 22, fontWeight: 600 },
  hoursBox:  { background: '#fff', padding: '12px 16px', borderRadius: 10, border: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  btn:       { width: '100%', padding: 14, color: '#fff', border: 'none', borderRadius: 10, fontSize: 16, fontWeight: 500, cursor: 'pointer' },
  doneBox:   { textAlign: 'center', padding: 14, background: '#d1fae5', color: '#065f46', borderRadius: 10, fontWeight: 500 },
  message:   { marginTop: 12, color: '#6b7280', fontSize: 14 },
};
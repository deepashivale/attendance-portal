import { useState, useEffect } from 'react';
import api from '../api';
import Navbar from './Navbar';
import { useAuth } from '../context/AuthContext';

export default function Timesheet() {
  const { user } = useAuth();
  const [myRecords,   setMyRecords]   = useState([]);
  const [teamRecords, setTeamRecords] = useState([]);
  const [tab, setTab] = useState('mine');

  useEffect(() => {
    api.get('/attendance/my').then(r => setMyRecords(r.data));
    if (user?.role === 'manager' || user?.role === 'hr') {
      api.get('/attendance/team').then(r => setTeamRecords(r.data));
    }
  }, []);

  const fmt = t => t ? new Date(t).toLocaleTimeString() : '—';

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
      <Navbar />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>Timesheet</h2>

        {(user?.role === 'manager' || user?.role === 'hr') && (
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            <button onClick={() => setTab('mine')} style={tab === 'mine' ? styles.tabActive : styles.tab}>My Records</button>
            <button onClick={() => setTab('team')} style={tab === 'team' ? styles.tabActive : styles.tab}>Team Records</button>
          </div>
        )}

        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              {tab === 'team' && <th style={styles.th}>Employee</th>}
              <th style={styles.th}>Date</th>
              <th style={styles.th}>Check-in</th>
              <th style={styles.th}>Check-out</th>
              <th style={styles.th}>Hours</th>
            </tr>
          </thead>
          <tbody>
            {(tab === 'mine' ? myRecords : teamRecords).map(r => (
              <tr key={r.id} style={styles.tr}>
                {tab === 'team' && <td style={styles.td}>{r.User?.name}</td>}
                <td style={styles.td}>{r.date}</td>
                <td style={styles.td}>{fmt(r.check_in_time)}</td>
                <td style={styles.td}>{fmt(r.check_out_time)}</td>
                <td style={styles.td}>{r.total_hours ? `${r.total_hours} hrs` : '—'}</td>
              </tr>
            ))}
            {(tab === 'mine' ? myRecords : teamRecords).length === 0 && (
              <tr><td colSpan={5} style={{ ...styles.td, color: '#9ca3af', textAlign: 'center' }}>No records found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  tab:       { padding: '8px 18px', border: '1px solid #d1d5db', borderRadius: 8, background: '#fff', cursor: 'pointer', fontSize: 14 },
  tabActive: { padding: '8px 18px', border: '1px solid #1D9E75', borderRadius: 8, background: '#d1fae5', color: '#065f46', cursor: 'pointer', fontSize: 14, fontWeight: 500 },
  table:     { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #e5e7eb' },
  thead:     { background: '#f9fafb' },
  th:        { padding: '12px 16px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#374151', borderBottom: '1px solid #e5e7eb' },
  tr:        { borderBottom: '1px solid #f3f4f6' },
  td:        { padding: '12px 16px', fontSize: 14, color: '#374151' },
};
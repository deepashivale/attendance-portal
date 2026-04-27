import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={styles.bar}>
      <span style={styles.logo}>Attendance Portal</span>
      <div style={styles.links}>
        {(user?.role === 'employee' || user?.role === 'manager') && (
          <>
            <a href="/checkin"    style={styles.link}>Check-in</a>
            <a href="/timesheet"  style={styles.link}>Timesheet</a>
            <a href="/leave/apply" style={styles.link}>My Leave</a>
          </>
        )}
        {user?.role === 'manager' && (
          <a href="/leave/approve" style={styles.link}>Approve Leave</a>
        )}
        {user?.role === 'hr' && (
          <>
            <a href="/timesheet"    style={styles.link}>Timesheet</a>
            <a href="/users"        style={styles.link}>Users</a>
            <a href="/leave/config" style={styles.link}>Leave Types</a>
            <a href="/leave/all"    style={styles.link}>All Leaves</a>
          </>
        )}
      </div>
      <div style={styles.right}>
        <span style={styles.name}>{user?.name}</span>
        <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
      </div>
    </div>
  );
}

const styles = {
  bar:       { display: 'flex', alignItems: 'center', background: '#fff', padding: '12px 24px', borderBottom: '1px solid #e5e7eb', gap: 24 },
  logo:      { fontWeight: 700, fontSize: 16, marginRight: 16 },
  links:     { display: 'flex', gap: 20, flex: 1 },
  link:      { color: '#374151', textDecoration: 'none', fontSize: 14 },
  right:     { display: 'flex', alignItems: 'center', gap: 12 },
  name:      { fontSize: 14, color: '#6b7280' },
  logoutBtn: { padding: '6px 14px', background: 'none', border: '1px solid #d1d5db', borderRadius: 6, cursor: 'pointer', fontSize: 13 },
};
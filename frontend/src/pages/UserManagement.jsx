import { useState, useEffect } from 'react';
import api from '../api';
import Navbar from './Navbar';

export default function UserManagement() {
  const [users,   setUsers]   = useState([]);
  const [managers, setManagers] = useState([]);
  const [form, setForm] = useState({ name: '', username: '', password: '', role: 'employee', manager_id: '' });
  const [message, setMessage] = useState('');

  const load = () => api.get('/users').then(r => {
    setUsers(r.data);
    setManagers(r.data.filter(u => u.role === 'manager'));
  });

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', form);
      setMessage('User created successfully!');
      setForm({ name: '', username: '', password: '', role: 'employee', manager_id: '' });
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || 'Error creating user');
    }
  };

  const toggleActive = async (user) => {
    await api.put(`/users/${user.id}`, { is_active: !user.is_active });
    load();
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
      <Navbar />
      <div style={{ maxWidth: 860, margin: '0 auto', padding: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>User Management</h2>

        <div style={styles.card}>
          <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>Create New User</h3>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={styles.field}><label style={styles.label}>Full Name</label>
                <input style={styles.input} value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
              <div style={styles.field}><label style={styles.label}>Username</label>
                <input style={styles.input} value={form.username} onChange={e => setForm({...form, username: e.target.value})} required /></div>
              <div style={styles.field}><label style={styles.label}>Password</label>
                <input style={styles.input} type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required /></div>
              <div style={styles.field}><label style={styles.label}>Role</label>
                <select style={styles.input} value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                </select></div>
              {form.role === 'employee' && (
                <div style={styles.field}><label style={styles.label}>Reporting Manager</label>
                  <select style={styles.input} value={form.manager_id} onChange={e => setForm({...form, manager_id: e.target.value})}>
                    <option value="">None</option>
                    {managers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select></div>
              )}
            </div>
            {message && <p style={{ color: '#1D9E75', fontSize: 13 }}>{message}</p>}
            <button type="submit" style={styles.btn}>Create User</button>
          </form>
        </div>

        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>All Users</h3>
        <table style={styles.table}>
          <thead><tr style={{ background: '#f9fafb' }}>
            <th style={styles.th}>Name</th><th style={styles.th}>Username</th>
            <th style={styles.th}>Role</th><th style={styles.th}>Status</th><th style={styles.th}>Action</th>
          </tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={styles.td}>{u.name}</td>
                <td style={styles.td}>{u.username}</td>
                <td style={styles.td}>{u.role}</td>
                <td style={styles.td}>
                  <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500,
                    background: u.is_active ? '#d1fae5' : '#fee2e2', color: u.is_active ? '#065f46' : '#991b1b' }}>
                    {u.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={styles.td}>
                  <button onClick={() => toggleActive(u)} style={{ ...styles.btn, padding: '5px 12px', fontSize: 12,
                    background: u.is_active ? '#E24B4A' : '#1D9E75' }}>
                    {u.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  card:  { background: '#fff', padding: 24, borderRadius: 10, border: '1px solid #e5e7eb', marginBottom: 24 },
  field: { marginBottom: 12 },
  label: { display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4, color: '#374151' },
  input: { width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' },
  btn:   { marginTop: 8, padding: '9px 20px', background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 10, overflow: 'hidden', border: '1px solid #e5e7eb' },
  th:    { padding: '12px 16px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#374151', borderBottom: '1px solid #e5e7eb' },
  td:    { padding: '12px 16px', fontSize: 14, color: '#374151' },
};
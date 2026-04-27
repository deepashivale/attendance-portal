import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login          from './pages/Login';
import CheckIn        from './pages/CheckIn';
import Timesheet      from './pages/Timesheet';
import ApplyLeave     from './pages/ApplyLeave';
import LeaveApproval  from './pages/LeaveApproval';
import UserManagement from './pages/UserManagement';
import LeaveConfig    from './pages/LeaveConfig';

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

function Home() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'hr') return <Navigate to="/users" />;
  return <Navigate to="/checkin" />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Home />} />
          <Route path="/checkin"
            element={<ProtectedRoute roles={['employee','manager']}><CheckIn /></ProtectedRoute>} />
          <Route path="/timesheet"
            element={<ProtectedRoute><Timesheet /></ProtectedRoute>} />
          <Route path="/leave/apply"
            element={<ProtectedRoute roles={['employee','manager']}><ApplyLeave /></ProtectedRoute>} />
          <Route path="/leave/approve"
            element={<ProtectedRoute roles={['manager']}><LeaveApproval /></ProtectedRoute>} />
          <Route path="/users"
            element={<ProtectedRoute roles={['hr']}><UserManagement /></ProtectedRoute>} />
          <Route path="/leave/config"
            element={<ProtectedRoute roles={['hr']}><LeaveConfig /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
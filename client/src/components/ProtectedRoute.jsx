import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, role }) {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role) {
    let userRole = 'student';
    try {
      if (userStr) {
        userRole = JSON.parse(userStr).role;
      }
    } catch (e) {
      console.error(e);
    }

    if (role === 'admin' && userRole === 'student') {
        return <Navigate to="/dashboard" replace />;
    }
    
    if (role === 'superadmin' && userRole !== 'superadmin') {
        return <Navigate to="/login" replace />;
    }
  }

  return children;
}

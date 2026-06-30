import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/common/landingpage';
import StudentDashboard from './pages/student/StudentDashboard';
import AdminUpload from './pages/admin/AdminUpload';
import AuthPage from './pages/common/AuthPage';

import SuperAdminDashboard from './pages/admin/SuperAdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import SpecialCourse from './pages/student/SpecialCourse';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage />} /> 
        <Route path="/special/:id" element={<SpecialCourse />} />
        <Route path="/dashboard" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminUpload /></ProtectedRoute>} />
        <Route path="/superadmin" element={<ProtectedRoute role="superadmin"><SuperAdminDashboard /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
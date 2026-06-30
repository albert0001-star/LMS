import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './AdminUpload.css'; // Reusing admin styles

export default function SuperAdminDashboard() {
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    try {
      const [coursesRes, usersRes] = await Promise.all([
        fetch('http://localhost:5000/api/courses', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('http://localhost:5000/api/auth/users', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      
      if (coursesRes.ok) setCourses(await coursesRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());
    } catch (error) {
      console.error("Failed to fetch superadmin data", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteCourse = async (id) => {
    const token = localStorage.getItem('token');
    if (!window.confirm("Are you sure you want to delete this course?")) return;
    try {
      const response = await fetch(`http://localhost:5000/api/courses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setCourses(courses.filter(course => course._id !== id));
      }
    } catch (error) {
      console.error("Error deleting course:", error);
    }
  };

  const handleDeleteUser = async (id) => {
    const token = localStorage.getItem('token');
    if (!window.confirm("Are you sure you want to delete this user/instructor? This cannot be undone.")) return;
    try {
      const response = await fetch(`http://localhost:5000/api/auth/users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setUsers(users.filter(user => user._id !== id));
      }
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div className="admin-container">
      <nav className="admin-nav">
        <Link to="/" className="nav-logo">CSIT Hub<span style={{color: "var(--accent)"}}>.</span></Link>
        <div style={{display: 'flex', gap: '15px', alignItems: 'center'}}>
          <span style={{fontWeight: 'bold', color: 'var(--primary)'}}>
            Welcome, {loggedInUser.name || 'Super Admin'}
          </span>
          <button className="btn-secondary" onClick={handleLogout} style={{ borderColor: '#FEE2E2', color: '#DC2626' }}>Logout</button>
        </div>
      </nav>

      <div className="admin-content" style={{ flexDirection: 'column' }}>
        
        {/* USERS TABLE */}
        <div className="manage-card" style={{ width: '100%', marginBottom: '2rem' }}>
          <div className="admin-header">
            <h2>Manage Users & Instructors</h2>
            <p>Delete users who upload inappropriate content.</p>
          </div>
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan="4" style={{textAlign: 'center', padding: '20px'}}>No users found.</td></tr>
                ) : (
                  users.map(user => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td><span className="badge" style={{background: user.role === 'instructor' ? '#FEF3C7' : '#F1F5F9', color: '#92400E'}}>{user.role}</span></td>
                      <td>
                        <button onClick={() => handleDeleteUser(user._id)} className="btn-delete">🗑️ Ban/Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* COURSES TABLE */}
        <div className="manage-card" style={{ width: '100%' }}>
          <div className="admin-header">
            <h2>Manage All Courses</h2>
            <p>Delete unnecessary code or videos uploaded by any instructor.</p>
          </div>
          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Program</th>
                  <th>Subject</th>
                  <th>Type</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {courses.length === 0 ? (
                  <tr><td colSpan="5" style={{textAlign: 'center', padding: '20px'}}>No courses found.</td></tr>
                ) : (
                  courses.map(course => (
                    <tr key={course._id}>
                      <td className="truncate" title={course.title}>{course.title}</td>
                      <td>{course.program || 'N/A'}</td>
                      <td>{course.subject}</td>
                      <td><span className={`badge ${course.type.toLowerCase()}`}>{course.type}</span></td>
                      <td>
                        <button onClick={() => handleDeleteCourse(course._id)} className="btn-delete">🗑️ Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

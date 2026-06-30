import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './AdminUpload.css';

export default function AdminUpload() {
  const [formData, setFormData] = useState({ title: '', program: 'CSIT', subject: 'DBMS', type: 'PDF', file: null });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  
  // State to hold data
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);

  // NEW: State to toggle between dropdown and custom text input for subjects
  const [isAddingCustomSubject, setIsAddingCustomSubject] = useState(false);

  const fetchCourses = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch('http://localhost:5000/api/courses/my-courses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCourses(data);
      }
    } catch (error) {
      console.error("Failed to fetch courses", error);
    }
  };

  // Fetch all students/users
  const fetchStudents = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch('http://localhost:5000/api/auth/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setStudents(data);
      }
    } catch (error) {
      console.error("Failed to fetch students", error);
    }
  };

  useEffect(() => {
    fetchCourses();
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTypeChange = (e) => {
    const newType = e.target.value;
    setFormData(prev => ({ 
      ...prev, 
      type: newType, 
      file: newType === 'Video' ? '' : null 
    }));
  };

  const handleFileChange = (e) => {
    setFormData(prev => ({ ...prev, file: e.target.files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    const token = localStorage.getItem('token');
    const formDataToSend = new FormData();
    
    formDataToSend.append('title', formData.title);
    formDataToSend.append('program', formData.program || 'CSIT');
    formDataToSend.append('subject', formData.subject); 
    
    // Keep the type exactly as selected — backend handles all types now
    formDataToSend.append('type', formData.type);
    
    // For file-based types: attach the actual file as multipart
    if (['PDF', 'Notes', 'Past Year Questions', 'LocalVideo'].includes(formData.type)) {
      if (!formData.file || typeof formData.file === 'string') {
        setMessage('❌ Please select a file to upload.');
        return;
      }
      formDataToSend.append('file', formData.file);
    }
    // For URL-based types: attach the URL as a text field named 'file'
    else if (formData.type === 'Video' || formData.type === 'Quiz') {
      if (!formData.file || typeof formData.file !== 'string' || !formData.file.trim()) {
        setMessage('❌ Please enter a URL.');
        return;
      }
      formDataToSend.append('file', formData.file.trim());
    }

    try {
      const response = await fetch('http://localhost:5000/api/courses/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formDataToSend,
      });

      if (response.ok) {
        setMessage('✅ Resource uploaded successfully!');
        setFormData({ title: '', program: formData.program, subject: formData.subject, type: formData.type, file: null });
        setIsAddingCustomSubject(false);
        setTimeout(() => setMessage(''), 4000);
        fetchCourses();
      } else {
        const errData = await response.json();
        setMessage(`❌ Failed: ${errData.error || 'Server error'}`);
      }
    } catch (error) {
      console.error("Error:", error);
      setMessage(`❌ Connection error: ${error.message}`);
    }
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem('token');
    if (!window.confirm("Are you sure you want to delete this resource?")) return;

    try {
      const response = await fetch(`http://localhost:5000/api/courses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setCourses(courses.filter(course => course._id !== id));
      } else {
        alert("Failed to delete resource.");
      }
    } catch (error) {
      console.error("Error deleting:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  // NEW: Automatically extract unique subjects from the database so the dropdown stays updated
  const baseSubjects = ["DBMS", "OS", "AI", "CN", "Compiler Design"];
  const uniqueSubjects = Array.from(new Set([...baseSubjects, ...courses.map(c => c.subject)]));

  // Get logged in user name
  const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div className="admin-container">
      <nav className="admin-nav">
        <Link to="/" className="nav-logo">CSIT Hub<span style={{color: "var(--accent)"}}>.</span></Link>
        <div style={{display: 'flex', gap: '15px', alignItems: 'center'}}>
          <span style={{fontWeight: 'bold', color: 'var(--text-main)'}}>
            Welcome, {loggedInUser.name || 'Instructor'}
          </span>
          <Link to="/dashboard"><button className="btn-secondary">View Dashboard</button></Link>
          <button className="btn-secondary" onClick={handleLogout} style={{ borderColor: '#FEE2E2', color: '#DC2626' }}>Logout</button>
        </div>
      </nav>

      <div className="admin-content">
        <div className="upload-card">
          <div className="admin-header">
            <h2>Admin Upload Portal</h2>
            <p>Add new study materials for students.</p>
          </div>

          <form onSubmit={handleSubmit} className="upload-form">
            <div className="form-group">
              <label htmlFor="title">Resource Title</label>
              <input type="text" id="title" name="title" value={formData.title} onChange={handleChange} required />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="program">Program</label>
                <select name="program" id="program" value={formData.program} onChange={handleChange}>
                  <option value="CSIT">BSc. CSIT</option>
                  <option value="BCA">BCA</option>
                  <option value="BIT">BIT</option>
                </select>
              </div>

              {/* UPDATED: Dynamic Subject Input */}
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                  <label htmlFor="subject" style={{ margin: 0 }}>Subject</label>
                  <button 
                    type="button" 
                    onClick={() => {
                      setIsAddingCustomSubject(!isAddingCustomSubject);
                      // Reset to default if canceling, or empty string if adding new
                      setFormData(prev => ({ ...prev, subject: isAddingCustomSubject ? uniqueSubjects[0] : '' }));
                    }}
                    style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}
                  >
                    {isAddingCustomSubject ? '✕ Cancel' : '+ Add Custom'}
                  </button>
                </div>
                
                {isAddingCustomSubject ? (
                  <input 
                    type="text" 
                    name="subject" 
                    placeholder="e.g., Web Development" 
                    value={formData.subject} 
                    onChange={handleChange} 
                    required 
                    autoFocus
                  />
                ) : (
                  <select name="subject" id="subject" value={formData.subject} onChange={handleChange}>
                    {uniqueSubjects.map((sub, index) => (
                      <option key={index} value={sub}>{sub}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="type">Resource Type</label>
                <select name="type" id="type" value={formData.type} onChange={handleTypeChange}>
                  <option value="PDF">PDF Document</option>
                  <option value="Notes">Notes (PDF)</option>
                  <option value="Past Year Questions">Past Year Questions (PDF)</option>
                  <option value="Quiz">Quiz (Link/PDF)</option>
                  <option value="Video">YouTube URL</option>
                  <option value="LocalVideo">Upload Video File</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="file">
                {formData.type === 'Video' || formData.type === 'Quiz' ? 'Paste Link URL' : 'Upload File'}
              </label>
              
              {['PDF', 'Notes', 'Past Year Questions'].includes(formData.type) && (
                <input type="file" id="file" accept=".pdf" onChange={handleFileChange} className="file-input" required />
              )}
              
              {formData.type === 'LocalVideo' && (
                <input type="file" id="file" accept="video/mp4,video/x-m4v,video/*" onChange={handleFileChange} className="file-input" required />
              )}
              
              {(formData.type === 'Video' || formData.type === 'Quiz') && (
                <input type="text" name="file" placeholder="Enter URL here..." value={typeof formData.file === 'string' ? formData.file : ''} onChange={handleChange} required />
              )}
            </div>

            <button type="submit" className="btn-primary submit-btn">Upload Resource</button>
            {message && <div className="success-message">{message}</div>}
          </form>
        </div>

        {/* RIGHT SIDE: Data Tables */}
        <div className="right-panels" style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
          
          <div className="manage-card">
            <div className="admin-header">
              <h2>Your Uploaded Resources</h2>
              <p>View and delete materials you have uploaded.</p>
            </div>
            
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Subject</th>
                    <th>Type</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.length === 0 ? (
                    <tr><td colSpan="4" style={{textAlign: 'center', padding: '20px'}}>No resources found.</td></tr>
                  ) : (
                    courses.map(course => (
                      <tr key={course._id}>
                        <td className="truncate" title={course.title}>{course.title}</td>
                        <td>{course.subject}</td>
                        <td><span className={`badge ${course.type.toLowerCase()}`}>{course.type}</span></td>
                        <td>
                          <button onClick={() => handleDelete(course._id)} className="btn-delete">
                            🗑️ Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {loggedInUser.role !== 'instructor' && (
            <div className="manage-card">
              <div className="admin-header">
                <h2>Registered Students</h2>
                <p>View everyone enrolled in the platform.</p>
              </div>
              
              <div className="table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email Address</th>
                      <th>Joined Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.length === 0 ? (
                      <tr><td colSpan="3" style={{textAlign: 'center', padding: '20px'}}>No students registered yet.</td></tr>
                    ) : (
                      students.map(student => (
                        <tr key={student._id}>
                          <td>{student.name}</td>
                          <td>{student.email}</td>
                          <td>{new Date(student.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}


        </div>
      </div>
    </div>
  );
}
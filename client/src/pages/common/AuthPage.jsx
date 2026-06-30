import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './AuthPage.css';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student' // Default to student
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    // Determine if we are hitting the login or register route
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData) // Notice we use JSON here, not FormData, because there are no files!
      });

      const data = await response.json();

      if (response.ok) {
        if (isLogin) {
          // LOGIN SUCCESS: Save the digital key card (token) to the browser's local storage
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          
          // Send them to the right dashboard based on their role
          if (data.user.role === 'superadmin') {
            navigate('/superadmin');
          } else if (data.user.role === 'admin' || data.user.role === 'instructor') {
            navigate('/admin');
          } else {
            navigate('/dashboard');
          }
        } else {
          // REGISTRATION SUCCESS: Tell them to log in now
          setMessage('✅ Account created successfully! Please log in.');
          setIsLogin(true); // Switch to login view
        }
      } else {
        setMessage(`❌ ${data.error}`);
      }
    } catch (error) {
      console.error("Auth error:", error);
      setMessage('❌ Server connection error.');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <Link to="/" className="auth-logo">CSIT Hub<span style={{color: "var(--accent)"}}>.</span></Link>
          <h2>{isLogin ? 'Welcome Back' : 'Create an Account'}</h2>
          <p>{isLogin ? 'Enter your credentials to access your account.' : 'Sign up to access CSIT resources.'}</p>
        </div>

        {message && <div className={`auth-message ${message.includes('✅') ? 'success' : 'error'}`}>{message}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="name" placeholder="John Doe" value={formData.name} onChange={handleChange} required={!isLogin} />
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input type="email" name="email" placeholder="student@csit.edu" value={formData.email} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label>I am a...</label>
              <select name="role" value={formData.role} onChange={handleChange}>
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
                <option value="admin">Teacher / Admin</option>
              </select>
            </div>
          )}

          <button type="submit" className="btn-primary auth-submit">
            {isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span className="auth-toggle" onClick={() => { setIsLogin(!isLogin); setMessage(''); }}>
              {isLogin ? 'Sign up' : 'Log in'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
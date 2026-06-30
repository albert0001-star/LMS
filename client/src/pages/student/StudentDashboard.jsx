import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import './StudentDashboard.css';

// --- COSINE SIMILARITY ALGORITHM ---
const getWordFrequencies = (text) => {
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w);
  const frequencies = {};
  words.forEach(word => {
    frequencies[word] = (frequencies[word] || 0) + 1;
  });
  return frequencies;
};

const calculateCosineSimilarity = (freqA, freqB) => {
  const allWords = new Set([...Object.keys(freqA), ...Object.keys(freqB)]);
  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  allWords.forEach(word => {
    const valA = freqA[word] || 0;
    const valB = freqB[word] || 0;
    dotProduct += valA * valB;
    magnitudeA += valA * valA;
    magnitudeB += valB * valB;
  });

  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
};
// -----------------------------------

export default function StudentDashboard() {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialSubject = queryParams.get('subject') || 'All';

  const [activeProgram, setActiveProgram] = useState('All');
  const [activeSubject, setActiveSubject] = useState(initialSubject);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeResource, setActiveResource] = useState(null);
  
  // UX Fix: Scroll to video player
  const videoPlayerRef = useRef(null);
  
  const navigate = useNavigate();
  const userString = localStorage.getItem('user');
  const user = userString ? JSON.parse(userString) : { name: 'Student' };
  const firstLetter = user.name ? user.name.charAt(0).toUpperCase() : 'S';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  // Extract unique programs
  const basePrograms = ["CSIT", "BCA", "BIT"];
  const programs = ["All", ...new Set([
    ...basePrograms,
    ...resources.map(res => res.program).filter(Boolean)
  ])];

  // Extract unique subjects based on active program
  const filteredByProgram = activeProgram === 'All' 
    ? resources 
    : resources.filter(res => res.program === activeProgram);

  const baseSubjects = ["DBMS", "OS", "AI", "CN", "Compiler Design"];
  const subjects = ["All", ...new Set([
    ...baseSubjects, 
    ...filteredByProgram.map(res => res.subject)
  ])];

  const [completedCourses, setCompletedCourses] = useState([]);
  
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/courses');
        if (response.ok) {
          const data = await response.json();
          setResources(data);
        } else {
          console.error("Failed to fetch courses");
        }
      } catch (error) {
        console.error("Error connecting to server:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchCompleted = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const res = await fetch('http://localhost:5000/api/courses/progress/completed', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setCompletedCourses(data);
        }
      } catch (e) {
        console.error(e);
      }
    };

    fetchCourses();
    fetchCompleted();
  }, []);

  const handleMarkCompleted = async (id) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch(`http://localhost:5000/api/courses/${id}/progress`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setCompletedCourses(prev => [...prev, id]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleWatchVideo = (res) => {
    setActiveResource(res);
    // Smooth scroll to top where the player is
    setTimeout(() => {
      if (videoPlayerRef.current) {
        videoPlayerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const filteredResources = filteredByProgram.filter(res => 
    activeSubject === 'All' ? true : res.subject === activeSubject
  );

  const getYouTubeEmbedUrl = (url) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}?rel=0`;
    }
    return url; 
  };

  const getRecommendations = () => {
    if (!activeResource) return [];

    const activeText = `${activeResource.title} ${activeResource.subject}`;
    const activeFreq = getWordFrequencies(activeText);

    const recommendations = resources
      .filter(res => res._id !== activeResource._id && res.type === 'Video') 
      .map(res => {
        const targetText = `${res.title} ${res.subject}`;
        const targetFreq = getWordFrequencies(targetText);
        const score = calculateCosineSimilarity(activeFreq, targetFreq);
        return { ...res, similarityScore: score };
      })
      .filter(res => res.similarityScore > 0)
      .sort((a, b) => b.similarityScore - a.similarityScore)
      .slice(0, 3);

    return recommendations;
  };

  return (
    <div className="dashboard-container">
      
      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
            <h2>CSIT Hub<span style={{ color: "var(--accent)" }}>.</span></h2>
          </Link>
        </div>
        
        <div className="sidebar-nav" style={{ marginBottom: '20px' }}>
          <p className="nav-label">PROGRAMS</p>
          <select 
            value={activeProgram} 
            onChange={(e) => {
              setActiveProgram(e.target.value);
              setActiveSubject('All'); // reset subject when changing program
            }}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-light)', marginBottom: '20px', fontFamily: 'inherit' }}
          >
            {programs.map((prog, idx) => (
              <option key={idx} value={prog}>{prog}</option>
            ))}
          </select>

          <p className="nav-label">SUBJECTS</p>
          <ul>
            {subjects.map((sub, index) => (
              <li 
                key={index} 
                className={activeSubject === sub ? 'active' : ''}
                onClick={() => setActiveSubject(sub)}
              >
                {sub}
              </li>
            ))}
          </ul>
        </div>

        <div className="sidebar-bottom">
          <Link to="/admin"><button className="btn-outline">Switch to Admin</button></Link>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1 className="greeting">Welcome back, {user.name.split(' ')[0]}! 👋</h1>
            <p className="subtitle">
              Showing resources for: <strong>{activeProgram}</strong> {activeSubject !== 'All' && `> ${activeSubject}`}
            </p>
          </div>
          <div className="user-profile" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div className="avatar">{firstLetter}</div>
            <button onClick={handleLogout} className="btn-outline" style={{ padding: '8px 12px', fontSize: '0.85rem' }}>Logout</button>
          </div>
        </header>

        {/* INLINE VIDEO PLAYER WITH RECOMMENDATIONS */}
        {activeResource && (
          <div className="inline-video-section" ref={videoPlayerRef}>
            <div className="video-header">
              <div>
                <h3>▶ Now Playing: {activeResource.title}</h3>
                <span className="subject-tag" style={{marginTop: '5px', display: 'inline-block'}}>{activeResource.subject}</span>
              </div>
              <button className="close-video-btn" onClick={() => setActiveResource(null)}>
                ✕ Close Player
              </button>
            </div>
            
            <div className="iframe-container">
              <iframe 
                src={getYouTubeEmbedUrl(activeResource.fileUrl)} 
                title="Video player" 
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
              ></iframe>
            </div>
            
            <div style={{marginTop: '1rem'}}>
              {completedCourses.includes(activeResource._id) ? (
                <span style={{color: '#059669', fontWeight: 'bold'}}>✅ You have completed this course!</span>
              ) : (
                <button className="btn-complete" onClick={() => handleMarkCompleted(activeResource._id)}>
                  Mark as Completed ✅
                </button>
              )}
            </div>

            {/* RECOMMENDATIONS UI */}
            {getRecommendations().length > 0 && (
              <div className="recommendations-container">
                <h4>Related Videos</h4>
                <div className="recommendations-grid">
                  {getRecommendations().map(rec => (
                    <div 
                      className="rec-card" 
                      key={rec._id} 
                      onClick={() => handleWatchVideo(rec)}
                    >
                      <div className="rec-info">
                        <span className="rec-subject">{rec.subject}</span>
                        <p className="rec-title">{rec.title} {completedCourses.includes(rec._id) && '✅'}</p>
                      </div>
                      <button className="btn-play-small">▶ Play</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* RESOURCE GRID */}
        {loading ? (
          <p>Loading resources...</p>
        ) : filteredResources.length > 0 ? (
          <div className="categorized-resources">
            {['Video', 'Notes', 'Past Year Questions', 'Quiz', 'PDF'].map(categoryType => {
              const items = filteredResources.filter(r => r.type === categoryType);
              if (items.length === 0) return null;
              
              const getIcon = (type) => {
                switch(type) {
                  case 'Video': return '📼 Videos';
                  case 'Notes': return '📝 Notes';
                  case 'Past Year Questions': return '📚 Past Year Questions';
                  case 'Quiz': return '✅ Quizzes';
                  default: return '📄 Documents';
                }
              };

              return (
                <div key={categoryType} className="resource-category-section" style={{marginBottom: '3rem'}}>
                  <h3 style={{ fontSize: '1.4rem', borderBottom: '2px solid var(--border-light)', paddingBottom: '10px', marginBottom: '20px', color: 'var(--text-main)' }}>
                    {getIcon(categoryType)}
                  </h3>
                  <div className="resource-grid">
                    {items.map((res) => (
                      <div className="resource-card" key={res._id}>
                        {completedCourses.includes(res._id) && <div className="completed-badge">✓</div>}
                        <div className="card-top">
                          <span className={`badge ${res.type.toLowerCase().replace(/\s+/g, '-')}`}>{res.type}</span>
                          <span className="subject-tag">{res.subject}</span>
                        </div>
                        <h3 className="resource-title">{res.title}</h3>
                        <div className="resource-meta">
                          <span>📅 {new Date(res.createdAt).toLocaleDateString()}</span>
                          {res.program && <span>🎓 {res.program}</span>}
                        </div>
                        
                        {res.type === 'Video' ? (
                          <button className="btn-view" onClick={() => handleWatchVideo(res)}>
                            ▶ Watch
                          </button>
                        ) : res.type === 'Quiz' ? (
                          <a href={res.fileUrl.startsWith('http') ? res.fileUrl : `http://localhost:5000${res.fileUrl}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                            <button className="btn-view" onClick={() => handleMarkCompleted(res._id)}>✅ Take Quiz</button>
                          </a>
                        ) : (
                          <a href={`http://localhost:5000${res.fileUrl}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                            <button className="btn-view" onClick={() => handleMarkCompleted(res._id)}>📄 Open Document</button>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <p>No resources found for this subject yet.</p>
          </div>
        )}
      </main>

    </div>
  );
}
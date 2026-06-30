import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

export default function LandingPage() {
  const [courses, setCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch free/database courses when the page loads
  useEffect(() => {
    const fetchPublicCourses = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/courses');
        if (response.ok) {
          const data = await response.json();
          setCourses(data);
        } else {
          console.error("Failed to fetch courses");
        }
      } catch (error) {
        console.error("Error connecting to server:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPublicCourses();
  }, []);

  const filteredCourses = courses.filter(course => 
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // --- MOCK DATA MATCHING YOUR SCREENSHOT ---
  const skillCategories = [
    { 
      title: "Web Development", 
      desc: "Build modern websites and web apps.",
      icon: "💻",
      img: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=400&auto=format&fit=crop" 
    },
    { 
      title: "IT Certifications", 
      desc: "Boost your credentials and career.",
      icon: "🏅",
      img: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=400&auto=format&fit=crop" 
    },
    { 
      title: "Data Science", 
      desc: "Analyze data and make smart decisions.",
      icon: "📊",
      img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=400&auto=format&fit=crop" 
    },
    { 
      title: "Generative AI", 
      desc: "Explore AI tools and build intelligent solutions.",
      icon: "✨",
      img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=400&auto=format&fit=crop" 
    }
  ];

  const trendingCourses = [
    {
      id: 1,
      title: "100 Days of Code: The Complete Web Dev Bootcamp",
      instructor: "Dr. Angela Yu",
      rating: "4.7",
      reviews: "(59,120)",
      price: "Rs. 3,199",
      badge: "Bestseller",
      img: "https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=500&auto=format&fit=crop"
    },
    {
      id: 2,
      title: "AI Engineer Core Track: LLM Engineering & Agents",
      instructor: "Maximilian Schwarzmüller",
      rating: "4.8",
      reviews: "(12,500)",
      price: "Rs. 2,499",
      badge: "Highest Rated",
      img: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=500&auto=format&fit=crop"
    },
    {
      id: 3,
      title: "Data Structures & Algorithms: Crack your Placement",
      instructor: "Abdul Bari",
      rating: "4.6",
      reviews: "(38,430)",
      price: "Rs. 1,999",
      badge: "Bestseller",
      img: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=500&auto=format&fit=crop"
    },
    {
      id: 4,
      title: "The Complete DBMS & SQL Masterclass 2026",
      instructor: "Colt Steele",
      rating: "4.7",
      reviews: "(42,100)",
      price: "Rs. 1,499",
      badge: null,
      img: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=500&auto=format&fit=crop"
    }
  ];

  const getSubjectImage = (subject) => {
    const images = {
      'DBMS': 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=500&auto=format&fit=crop',
      'OS': 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=500&auto=format&fit=crop',
      'AI': 'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=500&auto=format&fit=crop',
      'CN': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=500&auto=format&fit=crop'
    };
    return images[subject] || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=500&auto=format&fit=crop';
  };

  return (
    <div className="csit-pro-container">
      
      {/* 1. NAVBAR */}
      <nav className="csit-pro-nav">
        <div className="nav-left">
          <Link to="/" className="nav-logo-box">
            <span className="logo-text">CSIT</span>
            <span className="logo-badge">Hub</span>
          </Link>
          <button className="nav-dropdown-btn">Categories <span className="arrow-down">▼</span></button>
        </div>
        
        <div className="nav-search-bar">
          <span className="search-icon">🔍</span>
          <input 
            type="text" 
            placeholder="Search for anything (e.g. DBMS, Web Development)..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="nav-right">
          <Link to="/admin" className="nav-link hide-mobile">Instructor</Link>
          <Link to="/dashboard" className="nav-link hide-mobile">My Learning</Link>
          <Link to="/login" className="btn-pro-solid">Log in</Link>
        </div>
      </nav>

      {/* MAIN CONTENT AREA */}
      <main className="csit-pro-main">
        
        {/* 2. HERO BANNER */}
        {!searchQuery && (
          <div className="hero-banner-wrapper">
            <div className="hero-banner-bg">
              <div className="hero-floating-card">
                <h1>Courses as low as<br/>Rs. 499</h1>
                <p>Limited time offer. Skills for your CSIT semester and beyond. Sale ends soon.</p>
                <button className="btn-explore">Explore Courses</button>
              </div>
            </div>
          </div>
        )}

        {/* 3. CATEGORIES SECTION */}
        {!searchQuery && (
          <section className="pro-section">
            <div className="section-header-inline">
              <div className="section-icon-box" style={{background: '#e0e7ff', color: '#3730a3'}}>🎓</div>
              <div>
                <h2 className="section-title">Learn essential career and life skills</h2>
                <p className="section-subtitle">CSIT Hub helps you build in-demand skills to ace your semester and enhance your career.</p>
              </div>
            </div>
            
            <div className="category-card-grid">
              {skillCategories.map((cat, idx) => (
                <Link to="/special/1" className="pro-category-card" key={idx} style={{textDecoration: 'none', color: 'inherit'}}>
                  <img src={cat.img} alt={cat.title} />
                  <div className="category-content">
                    <div className="floating-icon">{cat.icon}</div>
                    <h3>{cat.title}</h3>
                    <p>{cat.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 4. TRENDING COURSES */}
        {!searchQuery && (
          <section className="pro-section">
            <div className="section-header-between">
              <div className="section-header-inline">
                <div className="section-icon-box" style={{background: '#ffedd5', color: '#c2410c'}}>🔥</div>
                <h2 className="section-title">Trending courses</h2>
              </div>
              <a href="#!" className="view-all-link">View all</a>
            </div>

            <div className="course-carousel">
              {trendingCourses.map((course) => (
                <Link to={`/special/${course.id}`} className="pro-course-card" key={course.id} style={{textDecoration: 'none', color: 'inherit'}}>
                  <div className="card-img">
                    <img src={course.img} alt={course.title} />
                  </div>
                  <div className="card-details">
                    <h3 className="course-title truncate-2">{course.title}</h3>
                    <p className="course-author">{course.instructor}</p>
                    <div className="course-rating-row">
                      <span className="rating-score">{course.rating}</span>
                      <span className="rating-stars">⭐⭐⭐⭐⭐</span>
                      <span className="rating-count">{course.reviews}</span>
                    </div>
                    <div className="course-price">{course.price}</div>
                    {course.badge && <div className="course-badge">{course.badge}</div>}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 5. DATABASE MATERIALS (VERTICAL CARDS LIKE TRENDING) */}
        <section className="pro-section" style={{ paddingBottom: '40px' }}>
          <div className="section-header-between">
            <div className="section-header-inline">
              <div className="section-icon-box" style={{background: '#dcfce7', color: '#15803d'}}>📖</div>
              <h2 className="section-title">
                {searchQuery ? `Search results for "${searchQuery}"` : "Based on your recent searches (Free Materials)"}
              </h2>
            </div>
            {!searchQuery && <a href="#!" className="view-all-link">View all</a>}
          </div>
          
          {loading ? (
            <p className="loading-text">Loading resources...</p>
          ) : (
            <div className="course-carousel">
              {filteredCourses.length > 0 ? (
                filteredCourses.slice(0, 4).map((course) => (
                  <Link to={`/dashboard?subject=${course.subject}`} className="pro-course-card" key={course._id} style={{textDecoration: 'none', color: 'inherit'}}>
                    <div className="card-img">
                      <img src={getSubjectImage(course.subject)} alt={course.title} />
                      <span className={`h-type-tag ${course.type.toLowerCase().replace(/\s+/g, '-')}`} style={{position: 'absolute', top: '10px', left: '10px', background: 'rgba(0,0,0,0.7)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem'}}>{course.type}</span>
                    </div>
                    <div className="card-details">
                      <h3 className="course-title truncate-2">{course.title}</h3>
                      <p className="course-author">CSIT Department • {course.subject}</p>
                      <div className="course-rating-row">
                        <span className="rating-score">4.5</span>
                        <span className="rating-stars">⭐⭐⭐⭐½</span>
                        <span className="rating-count">(University Verified)</span>
                      </div>
                      <div className="course-price" style={{ color: '#15803d' }}>Free</div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="empty-search-box" style={{ width: '100%' }}>
                  <p>No resources found matching your search. Try searching for "DBMS".</p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 6. FEATURES BOTTOM BANNER */}
        <div className="features-banner">
          <div className="feature-item">
            <span className="f-icon">🏅</span>
            <div>
              <h4>Quality Content</h4>
              <p>Curated by experts and industry professionals</p>
            </div>
          </div>
          <div className="feature-item">
            <span className="f-icon" style={{color: '#10b981'}}>🛡️</span>
            <div>
              <h4>Trusted by Students</h4>
              <p>Join thousands of CSIT students learning daily</p>
            </div>
          </div>
          <div className="feature-item">
            <span className="f-icon" style={{color: '#8b5cf6'}}>🏷️</span>
            <div>
              <h4>Affordable Learning</h4>
              <p>Premium courses at student-friendly prices</p>
            </div>
          </div>
          <div className="feature-item">
            <span className="f-icon" style={{color: '#f59e0b'}}>⏱️</span>
            <div>
              <h4>Learn Anytime</h4>
              <p>Access courses on any device, anytime</p>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
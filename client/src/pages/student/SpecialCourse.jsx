import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import './SpecialCourse.css';

export default function SpecialCourse() {
  const { id } = useParams();
  const [courseData, setCourseData] = useState(null);

  // Mock data mapping based on landing page courses
  const specialCoursesDb = {
    '1': {
      title: "100 Days of Code: The Complete Web Dev Bootcamp",
      instructor: "Dr. Angela Yu",
      rating: "4.7",
      reviews: "59,120",
      price: "Rs. 3,199",
      students: "850K+",
      lastUpdated: "June 2026",
      desc: "Master Web Development by building 100 projects in 100 days. Learn HTML, CSS, Javascript, React, Node, and more!",
      img: "https://images.unsplash.com/photo-1547658719-da2b51169166?q=80&w=500&auto=format&fit=crop",
      features: ["100+ Hours of Video", "Coding Exercises", "Certificate of Completion", "Lifetime Access"]
    },
    '2': {
      title: "AI Engineer Core Track: LLM Engineering & Agents",
      instructor: "Maximilian Schwarzmüller",
      rating: "4.8",
      reviews: "12,500",
      price: "Rs. 2,499",
      students: "45K+",
      lastUpdated: "May 2026",
      desc: "Become an AI Engineer. Learn to build advanced LLM applications, RAG pipelines, and autonomous AI agents.",
      img: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=500&auto=format&fit=crop",
      features: ["50+ Hours of Video", "Real-world AI Projects", "API Credits Included", "Certificate"]
    },
    '3': {
      title: "Data Structures & Algorithms: Crack your Placement",
      instructor: "Abdul Bari",
      rating: "4.6",
      reviews: "38,430",
      price: "Rs. 1,999",
      students: "200K+",
      lastUpdated: "January 2026",
      desc: "The ultimate guide to DSA. Crack interviews at FAANG companies with deep understanding of core concepts.",
      img: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=500&auto=format&fit=crop",
      features: ["70+ Hours of Video", "300+ LeetCode Solutions", "Mock Interviews", "Certificate"]
    },
    '4': {
      title: "The Complete DBMS & SQL Masterclass 2026",
      instructor: "Colt Steele",
      rating: "4.7",
      reviews: "42,100",
      price: "Rs. 1,499",
      students: "150K+",
      lastUpdated: "April 2026",
      desc: "Master Database Management Systems, advanced SQL queries, database design, and performance tuning.",
      img: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=500&auto=format&fit=crop",
      features: ["40+ Hours of Video", "Interactive SQL Terminal", "Real Database Dumps", "Certificate"]
    }
  };

  useEffect(() => {
    // In a real app, fetch from backend via ID
    if (specialCoursesDb[id]) {
      setCourseData(specialCoursesDb[id]);
    } else {
      // Fallback
      setCourseData(specialCoursesDb['1']);
    }
  }, [id]);

  if (!courseData) return <div style={{padding: '5rem', textAlign: 'center'}}>Loading...</div>;

  return (
    <div className="special-course-container">
      {/* NAVBAR */}
      <nav className="special-nav">
        <Link to="/" className="nav-logo">CSIT Hub<span style={{color: "var(--accent)"}}>.</span></Link>
        <Link to="/dashboard" className="btn-outline-back">← Back to Dashboard</Link>
      </nav>

      {/* HERO SECTION */}
      <header className="special-hero">
        <div className="hero-content">
          <span className="special-badge">Premium Course</span>
          <h1 className="special-title">{courseData.title}</h1>
          <p className="special-desc">{courseData.desc}</p>
          
          <div className="special-meta">
            <span className="meta-rating">{courseData.rating} ⭐ ({courseData.reviews} reviews)</span>
            <span>👥 {courseData.students} students</span>
            <span>📅 Last updated {courseData.lastUpdated}</span>
            <span>👨‍🏫 By {courseData.instructor}</span>
          </div>

          <div className="special-actions">
            <button className="btn-enroll">Enroll Now - {courseData.price}</button>
            <button className="btn-wishlist">♡ Add to Wishlist</button>
          </div>
        </div>
        
        <div className="hero-media">
          <div className="media-wrapper">
            <img src={courseData.img} alt={courseData.title} />
            <button className="btn-play-preview">▶ Preview Course</button>
          </div>
        </div>
      </header>

      {/* DETAILS SECTION */}
      <section className="special-details">
        <div className="details-main">
          <h2>What you'll learn</h2>
          <ul className="learning-list">
            <li>✔️ Build production-ready applications from scratch</li>
            <li>✔️ Master the latest industry-standard tools and practices</li>
            <li>✔️ Understand complex concepts through hands-on projects</li>
            <li>✔️ Prepare for technical interviews with confidence</li>
          </ul>

          <h2 style={{marginTop: '3rem'}}>Course Content</h2>
          <div className="curriculum-box">
            <div className="curriculum-item">
              <span>📖 Introduction & Setup</span>
              <span>15 mins</span>
            </div>
            <div className="curriculum-item">
              <span>📼 Core Fundamentals</span>
              <span>2.5 hours</span>
            </div>
            <div className="curriculum-item">
              <span>🚀 Advanced Topics</span>
              <span>4 hours</span>
            </div>
            <div className="curriculum-item">
              <span>🛠️ Capstone Project</span>
              <span>5 hours</span>
            </div>
          </div>
        </div>

        <aside className="details-sidebar">
          <div className="sidebar-card">
            <h3>This course includes:</h3>
            <ul className="features-list">
              {courseData.features.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </div>
  );
}

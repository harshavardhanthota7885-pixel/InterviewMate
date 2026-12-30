
import { Link } from 'react-router-dom'
import { Monitor, FileText, ArrowUpRight, Sparkles } from 'lucide-react'
import './Home.css'

function Home() {
  return (
    <section className="home-page">

      <div className="home-heading">
        <div className="home-eyebrow">
          <Sparkles size={15} />
          <span>YOUR AI INTERVIEW PARTNER</span>
        </div>

        <h1>
          Prepare. Practice. <span>Perform.</span>
        </h1>

        <p>
          Build confidence and sharpen your interview skills
          with personalized AI-powered interview practice.
        </p>
      </div>

      <div className="interview-mode-container">

        <Link to="/normal-interview" className="interview-mode-card">
          <div className="mode-card-top">
            <div className="mode-icon">
              <Monitor size={27} />
            </div>
            <span className="mode-number">01</span>
          </div>

          <div className="mode-card-content">
            <span className="mode-label">GENERAL PRACTICE</span>
            <h2>Questions-Based Interview</h2>

            <p>
              Practice technical and role-specific questions
              based on your selected job role, difficulty level
              and technology stack.
            </p>
          </div>

          <div className="mode-card-action">
            <span>Start Normal Interview</span>
            <ArrowUpRight size={19} />
          </div>
        </Link>

        <Link to="/resume-interview" className="interview-mode-card">
          <div className="mode-card-top">
            <div className="mode-icon">
              <FileText size={27} />
            </div>
            <span className="mode-number">02</span>
          </div>

          <div className="mode-card-content">
            <span className="mode-label">PERSONALIZED PRACTICE</span>
            <h2>Resume-Based Interview</h2>

            <p>
              Upload your resume and get personalized interview
              questions based on your skills, projects and
              experience.
            </p>
          </div>

          <div className="mode-card-action">
            <span>Start Resume Interview</span>
            <ArrowUpRight size={19} />
          </div>
        </Link>

      </div>

      <div className="home-footer-note">
        <span className="status-dot"></span>
        Practice smarter. Improve consistently. Get interview-ready.
      </div>

    </section>
  )
}

export default Home

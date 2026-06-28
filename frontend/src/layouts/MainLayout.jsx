import Navbar from "../components/Navbar";
import "../styles/dashboard.css";

function MainLayout({ children }) {
  return (
    <div className="site-layout">
      <Navbar />

      <main className="site-content">
        {children}
      </main>

      <footer className="site-footer">
        <div>
          <h3>EduPath</h3>
          <p>
            Personalized Student Assessment &
            Career Guidance Platform
          </p>
        </div>

        <div className="footer-links">
          <a href="/dashboard">Dashboard</a>
          <a href="/assessment">Assessment</a>
          <a href="/recommendations">Careers</a>
          <a href="/ai-mentor">AI Mentor</a>
        </div>
      </footer>
    </div>
  );
}

export default MainLayout;
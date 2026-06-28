import { NavLink, useNavigate } from "react-router-dom";

function Sidebar({ collapsed, onToggle }) {
  const navigate = useNavigate();
  const storedUser = window.localStorage.getItem("edupath_user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const linkItems = [
    { to: "/dashboard", label: "Dashboard", icon: "🏠" },
    { to: "/profile", label: "Profile", icon: "👤" },
    { to: "/assessment", label: "Assessment", icon: "📊" },
    { to: "/mental-wellness", label: "Wellness", icon: "❤️" },
    { to: "/recommendations", label: "Career", icon: "🎯" },
    { to: "/ai-mentor", label: "AI Mentor", icon: "🤖" }
  ];

  const handleLogout = () => {
    window.localStorage.removeItem("edupath_token");
    window.localStorage.removeItem("edupath_user");
    navigate("/");
  };

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-top">
        <div className="brand-block">
          <div className="brand-mark">EP</div>
          {!collapsed && (
            <div>
              <h1>EduPath</h1>
              <p>AI Career Guide</p>
            </div>
          )}
        </div>

        {!collapsed && (
          <div className="site-links" style={{ marginTop: 12, display: 'flex', gap: 10 }}>
            <a href="/about" style={{ color: '#cbd5e1', textDecoration: 'none' }}>About</a>
            <a href="/docs" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Docs</a>
          </div>
        )}

        <button className="sidebar-toggle" onClick={onToggle}>
          {collapsed ? "➡️" : "⬅️"}
        </button>
      </div>

      <nav className="sidebar-nav">
        {linkItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="nav-icon">{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="profile-summary">
          <div className="profile-circle small">
            {user ? user.username.charAt(0).toUpperCase() : "U"}
          </div>
          {!collapsed && (
            <div>
              <p className="footer-name">{user?.username || "Guest"}</p>
              <p className="footer-role">Student</p>
            </div>
          )}
        </div>
        {!collapsed && (
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;

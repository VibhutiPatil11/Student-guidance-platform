import { NavLink } from "react-router-dom";

function Navbar() {
  const storedUser =
    window.localStorage.getItem("edupath_user");

  const user = storedUser
    ? JSON.parse(storedUser)
    : null;

  return (
    <header className="top-navbar">

      <div className="brand">
        <div className="brand-logo">EP</div>
        <div>
          <h2>EduPath</h2>
          <p>Career Intelligence Platform</p>
        </div>
      </div>

      <nav className="nav-menu">
        <NavLink to="/dashboard">
          Dashboard
        </NavLink>

        <NavLink to="/assessment">
          Assessment
        </NavLink>

        <NavLink to="/recommendations">
          Careers
        </NavLink>

        <NavLink to="/ai-mentor">
          AI Mentor
        </NavLink>

        <NavLink to="/profile">
          Profile
        </NavLink>
      </nav>

      <div className="nav-user">
        <div className="profile-circle">
          {user?.username?.charAt(0).toUpperCase() || "S"}
        </div>
      </div>

    </header>
  );
}

export default Navbar;
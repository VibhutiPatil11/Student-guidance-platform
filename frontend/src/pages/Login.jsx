import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import "../styles/auth.css";

function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await loginUser({ username, password });

      if (response.success) {
        window.localStorage.setItem("edupath_token", response.token);
        window.localStorage.setItem("edupath_user", JSON.stringify(response.user));
        navigate("/dashboard");
      } else {
        alert(response.message || "Login failed.");
      }
    } catch {
      alert("Login Failed");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>EduPath</h1>
        <p>AI Powered Career Guidance</p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit">Login</button>
        </form>

        <button className="secondary-btn" onClick={() => navigate("/register")}>Create Account</button>
      </div>
    </div>
  );
}

export default Login;

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import "../styles/auth.css";

function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await registerUser({ username, password });

      if (response.success) {
        window.localStorage.setItem("edupath_token", response.token);
        window.localStorage.setItem("edupath_user", JSON.stringify(response.user));
        navigate("/dashboard");
      } else {
        alert(response.message || "Registration failed.");
      }
    } catch {
      alert("Registration Failed");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Join EduPath</h1>
        <p>Create your account</p>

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

          <button type="submit">Register</button>
        </form>

        <button className="secondary-btn" onClick={() => navigate("/")}>Back To Login</button>
      </div>
    </div>
  );
}

export default Register;

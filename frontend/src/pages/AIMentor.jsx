import { useState } from "react";

import MainLayout from "../layouts/MainLayout";

import { askAI } from "../services/aiService";
import axios from "axios";

function AIMentor() {

  const [question,
    setQuestion] =
    useState("");

  const [response,
    setResponse] =
    useState("");

  const [history, setHistory] = useState([]);

  const [loading,
    setLoading] =
    useState(false);

  const handleAsk =
    async () => {

      setLoading(true);

      try {

        const storedUser = window.localStorage.getItem("edupath_user");
        const user = storedUser ? JSON.parse(storedUser) : null;

        const result = await askAI(question, user?.id);

        setResponse(result.response);

        // prepend to local history for immediate feedback
        if (user) {
          setHistory((prev) => [{ question, response: result.response, created_at: new Date().toISOString() }, ...prev]);
        }

      } catch {

        setResponse(
          "Unable to get AI response."
        );
      }

      setLoading(false);
    };

  // load chat history
  useEffect(() => {
    const loadHistory = async () => {
      const storedUser = window.localStorage.getItem("edupath_user");
      const user = storedUser ? JSON.parse(storedUser) : null;
      if (!user) return;
      try {
        const res = await axios.get(`http://127.0.0.1:8000/ai/history/${user.id}`);
        if (res.data?.success) setHistory(res.data.history);
      } catch (e) {
        // ignore
      }
    };

    loadHistory();
  }, []);

  return (

    <MainLayout>

      <div className="dashboard-grid">

        <div className="dashboard-card">

          <h2>
            Student Context
          </h2>

          <p>
            Career:
            Software Engineer
          </p>

          <p>
            Assessment:
            68%
          </p>

          <p>
            Wellness:
            19
          </p>

        </div>

        <div className="dashboard-card">

          <h2>
            Quick Actions
          </h2>

          <ul>

            <li>
              Interview Preparation
            </li>

            <li>
              Study Roadmap
            </li>

            <li>
              Resume Review
            </li>

            <li>
              Career Guidance
            </li>

          </ul>

        </div>

      </div>

      <div className="dashboard-card">

        <h1>
          AI Mentor
        </h1>

        <textarea
          className="ai-textarea"
          rows="6"
          placeholder="Ask your AI mentor anything..."
          value={question}
          onChange={(e) =>
            setQuestion(
              e.target.value
            )
          }
        />

        <button
          className="predict-btn"
          onClick={
            handleAsk
          }
        >
          Ask AI
        </button>

      </div>

      {loading && (

        <div className="dashboard-card">

          <h3>
            Thinking...
          </h3>

        </div>

      )}

      {response && (

        <div className="dashboard-card">

          <h2>
            AI Response
          </h2>

          <p>{response}</p>

        </div>

      )}

      {history.length > 0 && (
        <div className="dashboard-card">
          <h2>Chat history</h2>
          <ul>
            {history.slice(0, 10).map((h, idx) => (
              <li key={idx}>
                <strong>{new Date(h.created_at).toLocaleString()}:</strong> {h.question} → {h.response}
              </li>
            ))}
          </ul>
        </div>
      )}

    </MainLayout>

  );
}

export default AIMentor;
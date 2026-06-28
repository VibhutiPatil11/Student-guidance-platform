import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { submitAssessment, getAssessmentHistory } from "../services/assessmentService";
import { useNavigate } from "react-router-dom";
import "../styles/assessment.css";
const questions = [
  { category: "Technical", question: "I enjoy solving logical problems." },
  { category: "Technical", question: "I like working with technology and computers." },
  { category: "Analytical", question: "I enjoy analyzing data and patterns." },
  { category: "Creative", question: "I prefer creative work over routine work." },
  { category: "Leadership", question: "I enjoy helping and guiding people." },
  { category: "Business", question: "I am interested in business and management." },
  { category: "Technical", question: "I enjoy learning new technical skills." },
  { category: "Leadership", question: "I like taking leadership roles." },
  { category: "Analytical", question: "I enjoy mathematics." },
  { category: "Project", question: "I like working on projects from start to finish." },
  { category: "Creative", question: "I enjoy designing user experiences." },
  { category: "Analytical", question: "I like working with statistics and experiments." },
  { category: "Technical", question: "I enjoy building and debugging software." },
  { category: "Business", question: "I enjoy reading about market trends and products." },
  { category: "Project", question: "I like coordinating tasks and delivering results." }
];

const choiceLabels = {
  1: "Strongly Disagree",
  2: "Disagree",
  3: "Neutral",
  4: "Agree",
  5: "Strongly Agree"
};

const careerMap = {
  Technical: "Software Engineer",
  Analytical: "Data Analyst",
  Creative: "UX Designer",
  Leadership: "Project Manager",
  Business: "Business Analyst",
  Project: "Product Manager"
};

function getCareerRecommendations(categoryScores) {
  const sorted = Object.entries(categoryScores).sort((a, b) => b[1] - a[1]).slice(0, 3);

  return sorted.map(([category, score]) => ({
    category,
    career: careerMap[category] || `${category} Specialist`,
    score,
  }));
}

// Skeleton cards shaped like the real history list, so the
// "Loading history..." text never gets replaced by a list of a
// different height in a single jarring frame.
function HistorySkeleton() {
  return (
    <div className="history-list">
      {Array.from({ length: 3 }).map((_, i) => (
        <div className="history-card skeleton-card" key={i}>
          <p className="skeleton skeleton-text short" />
          <p className="skeleton skeleton-text" style={{ height: "20px" }} />
          <p className="skeleton skeleton-text short" />
        </div>
      ))}
    </div>
  );
}

function Assessment() {
  const navigate = useNavigate();
  const storedUser = window.localStorage.getItem("edupath_user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState(() => {
    const stored = window.localStorage.getItem("assessmentAnswers");
    return stored ? JSON.parse(stored) : {};
  });
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }

    const loadHistory = async () => {
      setLoadingHistory(true);
      const response = await getAssessmentHistory(user.id);
      if (response.success) {
        setHistory(response.history);
      }
      setLoadingHistory(false);
    };

    loadHistory();
  }, [navigate, user]);

  useEffect(() => {
    window.localStorage.setItem("assessmentAnswers", JSON.stringify(answers));
  }, [answers]);

  const selectedAnswer = answers[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const handleSelect = (value) => {
    setAnswers({ ...answers, [currentQuestion]: value });
  };

  const nextQuestion = () => {
    if (answers[currentQuestion] === undefined) {
      alert("Select an answer first.");
      return;
    }
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const buildCategoryScores = () => {
    return questions.reduce((acc, item, index) => {
      const value = Number(answers[index] || 0);
      acc[item.category] = (acc[item.category] || 0) + value;
      return acc;
    }, {});
  };

  const handleSubmit = async () => {
    if (answers[currentQuestion] === undefined) {
      alert("Select an answer before submitting.");
      return;
    }

    const totalScore = Object.values(answers).reduce(
      (sum, value) => sum + Number(value),
      0
    );
    const percentage = Math.round((totalScore / (questions.length * 5)) * 100);
    const categoryScores = buildCategoryScores();
    const recommendedCareers = getCareerRecommendations(categoryScores);

    try {
      const response = await submitAssessment({
        user_id: user.id,
        total_score: totalScore,
        percentage,
        answers,
        category_scores: categoryScores
      });
      if (response.success) {
        setHistory((prev) => [
          {
            id: response.attempt_id,
            total_score: totalScore,
            percentage,
            category_scores: categoryScores,
            created_at: new Date().toISOString()
          },
          ...prev
        ]);
      }
      setResult({ totalScore, percentage, categoryScores, recommendedCareers });
    } catch (error) {
      console.error(error);
      alert("Assessment submit failed. Results are shown locally.");
      setResult({ totalScore, percentage, categoryScores, recommendedCareers });
    }
  };

  if (result) {
    const maxCategory = Object.entries(result.categoryScores).sort((a, b) => b[1] - a[1])[0];
    const primaryCareer = maxCategory ? careerMap[maxCategory[0]] : "Career Specialist";
    const previousAttempt = history.find((h) => h.percentage !== result.percentage) || history[0] || null;

    return (
      <MainLayout>
        <div className="question-container result-page fade-in">
          <div className="result-header">
            <div>
              <p className="eyebrow">Assessment Results</p>
              <h1>Career Fit Summary</h1>
              <p className="result-description">
                Your profile has been analyzed and career matches are generated based on your strongest skill categories.
              </p>
            </div>
            <div className="score-chip">
              <span>Overall Score</span>
              <strong>{result.percentage}%</strong>
            </div>
          </div>

          <div className="result-grid">
            <div className="career-card">
              <p className="card-label">Best career fit</p>
              <h2>{primaryCareer}</h2>
              <p>
                Based on your strongest performance in {maxCategory?.[0]} skills.
              </p>
            </div>

            <div className="career-card">
              <p className="card-label">Assessment Total</p>
              <h2>{result.totalScore} / {questions.length * 5}</h2>
              <p>Strong response pattern across the quiz.</p>
            </div>

            <div className="career-card">
              <p className="card-label">Recommended areas</p>
              <ul>
                {result.recommendedCareers.map((item) => (
                  <li key={item.category}>
                    <strong>{item.career}</strong> — {item.category}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="category-trends">
            <h2>Category performance</h2>
            <div className="category-list">
              {Object.entries(result.categoryScores).map(([category, score]) => {
                const maxPossible = questions.filter((q) => q.category === category).length * 5;
                const percent = Math.round((score / maxPossible) * 100) || 0;
                return (
                  <div key={category} className="category-row">
                    <div className="category-row-header">
                      <span>{category}</span>
                      <span>{percent}%</span>
                    </div>
                    <div className="category-bar">
                      <div className="category-fill" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="comparison-panel">
            <h2>Before vs Now</h2>
            {previousAttempt ? (
              <div className="comparison-list">
                {Object.entries(result.categoryScores).map(([category, score]) => {
                  const maxPossible = questions.filter((q) => q.category === category).length * 5;
                  const currentPercent = Math.round((score / maxPossible) * 100) || 0;
                  const prevScore = previousAttempt.category_scores?.[category] || 0;
                  const prevPercent = Math.round((prevScore / maxPossible) * 100) || 0;
                  return (
                    <div key={category} className="comparison-row">
                      <div className="comparison-label">
                        <span>{category}</span>
                        <span>{prevPercent}% → {currentPercent}%</span>
                      </div>
                      <div className="comparison-bars">
                        <div className="bar prev" style={{ width: `${prevPercent}%` }} />
                        <div className="bar now" style={{ width: `${currentPercent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p>No previous attempt available for comparison.</p>
            )}
          </div>

          <div className="career-suggestions">
            <h2>Recommended Career Paths</h2>

            <p>
              Based on your strongest assessment categories,
              these careers align best with your profile.
            </p>

            <div className="suggestion-grid">
              {result.recommendedCareers.map((item) => (
                <div key={item.category} className="suggestion-card">
                  <h3>{item.career}</h3>

                  <p>
                    {item.category} Score:
                    {" "}
                    {Math.round(
                      (
                        item.score /
                        (
                          questions.filter(
                            (q) => q.category === item.category
                          ).length * 5
                        )
                      ) * 100
                    )}%
                  </p>

                  <ul>
                    <li>Career Match</li>
                    <li>Skill Development</li>
                    <li>Roadmap Guidance</li>
                  </ul>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: "32px",
                padding: "24px",
                borderRadius: "16px",
                background: "#f8fafc"
              }}
            >
              <h2>Mental Wellness Assessment</h2>

              <p>
                Complete a wellness assessment so EduPath
                can combine aptitude, interests and mental
                wellbeing before generating your final
                career recommendation.
              </p>

              <button
                className="predict-btn"
                onClick={() =>
                  navigate("/mental-wellness")
                }
              >
                Continue To Mental Wellness →
              </button>
            </div>
          </div>

          <div className="dashboard-card">
            <h2>Continue Your Assessment Journey</h2>

            <p>
              Aptitude alone is not enough. EduPath also
              considers your emotional wellbeing, confidence,
              stress level and motivation before generating
              final career recommendations.
            </p>

            <button
              className="predict-btn"
              onClick={() => navigate("/mental-wellness")}
            >
              Continue To Mental Wellness →
            </button>
          </div>
          <div className="history-panel">
            <h2>Recent assessment history</h2>
            {loadingHistory ? (
              <HistorySkeleton />
            ) : (
              <div className="history-list fade-in">
                {history.slice(0, 3).map((attempt) => (
                  <div key={attempt.id} className="history-card">
                    <p>{new Date(attempt.created_at).toLocaleDateString()}</p>
                    <strong>{attempt.percentage}%</strong>
                    <span>{attempt.total_score} points</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="question-container fade-in">
        <div className="question-card">
          <div className="question-header">
            <div>
              <p className="eyebrow">Career Assessment</p>
              <h1>{questions[currentQuestion].question}</h1>
              <p className="question-subtitle">
                Category: {questions[currentQuestion].category}
              </p>
            </div>
            <div className="question-meta">
              <span>{currentQuestion + 1} / {questions.length}</span>
              <div className="progress-pill">{Math.round(progress)}%</div>
            </div>
          </div>

          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>

          <div className="answer-summary">
            <p>Selected answer:</p>
            <strong>{selectedAnswer ? choiceLabels[selectedAnswer] : "No selection yet"}</strong>
          </div>

          <div className="rating-scale">
            <span>Strongly Disagree</span>

            <div className="rating-options">
              {[1,2,3,4,5].map((value) => (
                <label key={value} className="rating-label">
                  <input
                    type="radio"
                    name="answer"
                    checked={selectedAnswer === value}
                    onChange={() => handleSelect(value)}
                  />
                  <span>{value}</span>
                </label>
              ))}
            </div>

            <span>Strongly Agree</span>
          </div>

          <div className="scale-labels">
            <span>Strongly Disagree</span>
            <span>Strongly Agree</span>
          </div>

          <div className="navigation-buttons">
            <button
              className="action-btn"
              onClick={prevQuestion}
              disabled={currentQuestion === 0}
            >
              Previous
            </button>

            {currentQuestion === questions.length - 1 ? (
              <button
                className="predict-btn"
                onClick={handleSubmit}
              >
                Finish Assessment
              </button>
            ) : (
              <button
                className="predict-btn"
                onClick={nextQuestion}
              >
                Next Question
              </button>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default Assessment;

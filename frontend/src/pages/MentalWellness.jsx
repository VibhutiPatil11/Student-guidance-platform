import { useState } from "react";
import axios from "axios";
import MainLayout from "../layouts/MainLayout";
import { useNavigate } from "react-router-dom";
import "../styles/mentalwellness.css";
const questions = [
  "I feel motivated to study.",
  "I can manage my stress effectively.",
  "I feel confident about my future.",
  "I get enough sleep regularly.",
  "I feel emotionally balanced."
];

const options = [
  { value: 1, label: "Very Poor" },
  { value: 2, label: "Poor" },
  { value: 3, label: "Average" },
  { value: 4, label: "Good" },
  { value: 5, label: "Excellent" }
];

function MentalWellness() {
  const navigate = useNavigate();

  const [currentQuestion, setCurrentQuestion] =
    useState(0);

  const [answers, setAnswers] = useState({});

  // Read synchronously (lazy initializer) instead of in a
  // useEffect, so the "Previous Wellness Result" card is
  // present on the very first render instead of popping in
  // a frame later (which reads as a flicker).
  const [lastMood, setLastMood] = useState(() => {
    try {
      const stored = localStorage.getItem(
        "mental_wellness_latest"
      );
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const progress =
    ((currentQuestion + 1) /
      questions.length) *
    100;

  const handleSelect = (
    value
  ) => {
    setAnswers({
      ...answers,
      [currentQuestion]: value
    });
  };

  const nextQuestion = () => {
    if (
      answers[currentQuestion] ===
      undefined
    ) {
      alert(
        "Select an option first"
      );
      return;
    }

    if (
      currentQuestion <
      questions.length - 1
    ) {
      setCurrentQuestion(
        currentQuestion + 1
      );
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(
        currentQuestion - 1
      );
    }
  };

  const handleSubmit =
    async () => {
      let totalScore = 0;

      Object.values(
        answers
      ).forEach((score) => {
        totalScore += score;
      });

      let stressLevel =
        "High";

      if (totalScore >= 20) {
        stressLevel = "Low";
      } else if (
        totalScore >= 15
      ) {
        stressLevel =
          "Moderate";
      }

      const wellnessIndex =
        Math.round(
          (totalScore / 25) *
            100
        );

      try {
        const storedUser =
          localStorage.getItem(
            "edupath_user"
          );

        const user =
          storedUser
            ? JSON.parse(
                storedUser
              )
            : null;

        await axios.post(
          "http://127.0.0.1:8000/mental-health/submit",
          {
            user_id:
              user?.id || 0,
            mood_score:
              totalScore,
            stress_level:
              stressLevel
          }
        );

        localStorage.setItem(
          "mental_wellness_latest",
          JSON.stringify({
            score:
              totalScore,
            wellnessIndex,
            stress:
              stressLevel,
            created_at:
              new Date().toISOString()
          })
        );

        navigate(
          "/recommendations"
        );
      } catch (error) {
        console.error(error);

        alert(
          "Submission Failed"
        );
      }
    };

  const selectedAnswer =
    answers[currentQuestion];

  return (
    <MainLayout>
      {lastMood && (
        <div className="dashboard-card fade-in">
          <h2>
            Previous Wellness
            Result
          </h2>

          <p>
            Score:
            {" "}
            {lastMood.score}
          </p>

          <p>
            Wellness:
            {" "}
            {lastMood.wellnessIndex ||
              "--"}
            %
          </p>

          <p>
            Stress:
            {" "}
            {lastMood.stress}
          </p>
        </div>
      )}

      <div className="question-container">
        <div className="question-card">
          <div className="question-header">
            <div>
              <p className="eyebrow">
                Mental Wellness
              </p>

              <h1>
                {
                  questions[
                    currentQuestion
                  ]
                }
              </h1>
            </div>

            <div className="question-meta">
              <span>
                Question
                {" "}
                {currentQuestion +
                  1}
                {" / "}
                {
                  questions.length
                }
              </span>

              <div className="progress-pill">
                {Math.round(
                  progress
                )}
                %
              </div>
            </div>
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${progress}%`
              }}
            />
          </div>

          <div className="answer-summary">
            <span>
              Selected:
            </span>

            <strong>
              {selectedAnswer
                ? options.find(
                    (o) =>
                      o.value ===
                      selectedAnswer
                  )?.label
                : "No Selection"}
            </strong>
          </div>

          <div className="rating-scale">

            <span className="scale-text">
              Very Poor
            </span>

            <div className="rating-options">
              {options.map((option) => (
                <label
                  key={option.value}
                  className="rating-label"
                >
                  <input
                    type="radio"
                    name={`wellness-${currentQuestion}`}
                    checked={
                      selectedAnswer === option.value
                    }
                    onChange={() =>
                      handleSelect(option.value)
                    }
                  />

                  <span>
                    {option.value}
                  </span>
                </label>
              ))}
            </div>

            <span className="scale-text">
              Excellent
            </span>

          </div>

          <div className="navigation-buttons">
            <button
              className="action-btn"
              onClick={
                prevQuestion
              }
              disabled={
                currentQuestion ===
                0
              }
            >
              Previous
            </button>

            {currentQuestion ===
            questions.length -
              1 ? (
              <button
                className="predict-btn"
                onClick={
                  handleSubmit
                }
              >
                Generate Career
                Match
              </button>
            ) : (
              <button
                className="predict-btn"
                onClick={
                  nextQuestion
                }
              >
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default MentalWellness;
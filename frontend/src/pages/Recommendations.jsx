import { useEffect, useMemo, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import {
  getRecommendations,
  getRecommendationHistory
} from "../services/recommendationService";
import "../styles/recommendations.css";

// Central pool of careers: roadmap + short blurb.
// Used both for the learning roadmap and for picking
// "Alternative Career Paths" so the predicted career is
// never repeated in its own alternatives list.
const careerPool = {
  "Data Analyst": {
    blurb: "Turn raw data into business decisions.",
    roadmap: [
      "Excel & Statistics",
      "SQL",
      "Python",
      "Pandas & NumPy",
      "Power BI / Tableau",
      "Projects & Internship"
    ]
  },
  "Software Engineer": {
    blurb: "Design and build scalable applications.",
    roadmap: [
      "DSA",
      "DBMS",
      "OS",
      "Computer Networks",
      "MERN / Backend",
      "Projects & Interviews"
    ]
  },
  "Business Analyst": {
    blurb: "Bridge business goals with data-driven strategy.",
    roadmap: [
      "Excel",
      "SQL",
      "Power BI",
      "Business Communication",
      "Case Studies",
      "Internships"
    ]
  },
  "Product Manager": {
    blurb: "Own the vision and roadmap for a product.",
    roadmap: [
      "Market Research",
      "Wireframing",
      "Agile & Scrum",
      "Analytics",
      "Stakeholder Communication",
      "Capstone Project"
    ]
  },
  "Data Engineer": {
    blurb: "Build the pipelines that power data products.",
    roadmap: [
      "SQL & NoSQL",
      "Python",
      "ETL Pipelines",
      "Cloud (AWS/GCP)",
      "Big Data Tools",
      "Projects & Internship"
    ]
  },
  "UI/UX Designer": {
    blurb: "Craft intuitive, delightful user experiences.",
    roadmap: [
      "Design Fundamentals",
      "Figma",
      "User Research",
      "Prototyping",
      "Design Systems",
      "Portfolio"
    ]
  }
};

const defaultRoadmap = [
  "Skill Development",
  "Projects",
  "Certifications",
  "Portfolio",
  "Internships",
  "Placement Preparation"
];

// Pick up to `count` alternative careers, always excluding
// whatever career was already predicted as the main result.
function pickAlternatives(predictedCareer, count = 3) {
  return Object.keys(careerPool)
    .filter((name) => name !== predictedCareer)
    .slice(0, count);
}

// De-duplicate prediction history so the same career run
// (same career + same confidence + same timestamp) doesn't
// render twice if the backend returns it more than once.
function dedupeHistory(history) {
  const seen = new Set();
  return history.filter((item) => {
    const key = [
      item.career || item.career_name,
      item.confidence,
      item.created_at
    ].join("|");

    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function Recommendations() {
  const [career, setCareer] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generateRecommendation();
  }, []);

  const generateRecommendation = async () => {
    setLoading(true);

    try {
      const user = JSON.parse(
        localStorage.getItem("edupath_user")
      );

      if (!user) {
        setLoading(false);
        return;
      }

      const assessmentResponse = await fetch(
        `http://127.0.0.1:8000/assessment/history/${user.id}`
      );
      const assessmentData = await assessmentResponse.json();

      const wellnessResponse = await fetch(
        `http://127.0.0.1:8000/mental-health/history/${user.id}`
      );
      const wellnessData = await wellnessResponse.json();

      const latestAssessment = assessmentData.history?.[0];
      const latestWellness = wellnessData.history?.[0];

      const recommendation = await getRecommendations({
        user_id: user.id,
        assessment_score: latestAssessment?.percentage || 50,
        wellness_score:
          latestWellness?.wellness_index ||
          latestWellness?.mood_score ||
          15,
        interest: "Technology"
      });

      if (recommendation?.career) {
        setCareer(recommendation.career);
        setConfidence(
          Math.round((recommendation.confidence || 0.85) * 100)
        );
      }

      const historyResponse = await getRecommendationHistory(user.id);

      if (historyResponse.success) {
        setHistory(dedupeHistory(historyResponse.history || []));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const roadmap = careerPool[career]?.roadmap || defaultRoadmap;
  const blurb =
    careerPool[career]?.blurb ||
    "A strong match based on your assessment and wellness profile.";

  // Recomputed any time `career` changes so alternatives
  // never include the career that was just predicted.
  const alternatives = useMemo(
    () => pickAlternatives(career, 3),
    [career]
  );

  return (
    <MainLayout>
      <div className="recommendation-container">
        <div className="rec-hero">
          <p className="eyebrow">Final Career Verdict</p>

          {loading ? (
            <h1 className="rec-skeleton">Generating...</h1>
          ) : (
            <h1>{career || "No prediction yet"}</h1>
          )}

          {!loading && career && <p className="rec-blurb">{blurb}</p>}

          <div className="confidence-row">
            <div className="confidence-bar-track">
              <div
                className="confidence-bar-fill"
                style={{ width: `${confidence}%` }}
              />
            </div>
            <span className="confidence-value">{confidence}%</span>
          </div>

          <p className="rec-source-label">Generated using</p>

          <div className="source-pills">
            <span className="pill">✓ Assessment Score</span>
            <span className="pill">✓ Wellness Score</span>
            <span className="pill">✓ Student Profile</span>
            <span className="pill">✓ Interest Alignment</span>
          </div>
        </div>

        <div className="rec-grid">
          <div className="dashboard-card">
            <h2>Why This Career?</h2>

            <ul className="reason-list">
              <li>Strong aptitude match</li>
              <li>Consistent assessment performance</li>
              <li>Suitable wellness profile</li>
              <li>Good future growth</li>
            </ul>
          </div>

          <div className="dashboard-card">
            <h2>Learning Roadmap</h2>

            <ol className="roadmap-list">
              {roadmap.map((step, index) => (
                <li key={step}>
                  <span className="roadmap-index">{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="dashboard-card">
            <h2>Alternative Career Paths</h2>

            {alternatives.length === 0 ? (
              <p className="empty-state">No alternatives available.</p>
            ) : (
              <ul className="alt-list">
                {alternatives.map((name) => (
                  <li key={name}>
                    <span className="alt-name">{name}</span>
                    <span className="alt-blurb">
                      {careerPool[name].blurb}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="dashboard-card">
          <h2>Previous Predictions</h2>

          {history.length === 0 ? (
            <p className="empty-state">No prediction history.</p>
          ) : (
            <div className="history-grid">
              {history.map((item, idx) => (
                <div
                  key={item.id ?? idx}
                  className="history-card"
                >
                  <strong>{item.career || item.career_name}</strong>

                  <p>
                    Confidence:{" "}
                    {Math.round((item.confidence || 0) * 100)}%
                  </p>

                  <p className="history-date">
                    {item.created_at
                      ? new Date(item.created_at).toLocaleDateString()
                      : "Latest"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default Recommendations;

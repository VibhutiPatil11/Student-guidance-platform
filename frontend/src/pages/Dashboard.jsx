import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import StatCard from "../components/StatCard";
import { getProfile } from "../services/profileService";
import { getAssessmentHistory } from "../services/assessmentService";
import { getRecommendationHistory } from "../services/recommendationService";
import axios from "axios";
import { TimeSeriesChart, CategoryBar } from "../components/ChartPanel";
import "../styles/dashboard.css";
const careerMap = {
  Technical: "Software Engineer",
  Analytical: "Data Analyst",
  Creative: "UX Designer",
  Leadership: "Project Manager",
  Business: "Business Analyst",
  Project: "Product Manager"
};

// Skeleton placeholder shaped exactly like the real dashboard
// (hero + 4 stat cards + 2 grid cards) so swapping to real data
// doesn't cause a layout jump / flicker.
function DashboardSkeleton() {
  return (
    <>
      <div className="hero-section">
        <div>
          <h1 className="skeleton skeleton-title">Welcome Back</h1>
          <p className="skeleton skeleton-text short">loading</p>
        </div>
      </div>

      <div className="cards">
        {Array.from({ length: 4 }).map((_, i) => (
          <div className="stat-card skeleton-card" key={i}>
            <p className="skeleton skeleton-text short">title</p>
            <p
              className="skeleton skeleton-text"
              style={{ height: "32px", width: "70%" }}
            >
              value
            </p>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card skeleton-card">
          <p className="skeleton skeleton-title">Career Prediction</p>
          <p className="skeleton skeleton-text" />
          <p className="skeleton skeleton-text short" />
        </div>

        <div className="dashboard-card skeleton-card">
          <p className="skeleton skeleton-title">Recent Assessment</p>
          <p className="skeleton skeleton-text" />
          <p className="skeleton skeleton-text short" />
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card skeleton-card">
          <p className="skeleton skeleton-title">Assessment Trend</p>
          <div
            className="skeleton"
            style={{ height: "160px", width: "100%" }}
          />
        </div>

        <div className="dashboard-card skeleton-card">
          <p className="skeleton skeleton-title">Wellness Trend</p>
          <div
            className="skeleton"
            style={{ height: "160px", width: "100%" }}
          />
        </div>
      </div>
    </>
  );
}

function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [wellnessHistory, setWellnessHistory] = useState([]);
  const [recommendationHistory, setRecommendationHistory] = useState([]);
  const [careerMatch, setCareerMatch] = useState("Pending");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("edupath_user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    if (!user) return;

    const loadData = async () => {
      try {
        const [
          profileResponse,
          assessmentResponse,
          recommendationResponse,
          wellnessResponse
        ] = await Promise.all([
          getProfile(user.id),
          getAssessmentHistory(user.id),
          getRecommendationHistory(user.id),
          axios.get(
            `http://127.0.0.1:8000/mental-health/history/${user.id}`
          )
        ]);

        if (profileResponse.success) {
          setProfile(profileResponse.profile);
        }

        if (assessmentResponse.success) {
          setHistory(assessmentResponse.history);

          const latest = assessmentResponse.history[0];

          if (latest?.category_scores) {
            const topCategory = Object.entries(
              latest.category_scores
            ).sort((a, b) => b[1] - a[1])[0]?.[0];

            setCareerMatch(
              careerMap[topCategory] || "Career Specialist"
            );
          }
        }

        if (recommendationResponse.success) {
          setRecommendationHistory(
            recommendationResponse.history
          );

          if (
            recommendationResponse.history?.length > 0
          ) {
            setCareerMatch(
              recommendationResponse.history[0].career ||
              recommendationResponse.history[0].career_name
            );
          }
        }

        if (wellnessResponse.data?.success) {
          setWellnessHistory(
            wellnessResponse.data.history
          );
        }
      } catch (error) {
        console.error(error);
      }

      setLoading(false);
    };

    loadData();
  }, []);

  const latestAssessment = history?.[0];
  const latestWellness = wellnessHistory?.[0];

  const assessmentScore =
    latestAssessment?.percentage
      ? `${latestAssessment.percentage}%`
      : "--";

  const wellnessScore =
    latestWellness?.wellness_index
      ? `${Math.round(latestWellness.wellness_index)}%`
      : latestWellness?.mood_score || "--";

  const profileCompletion =
    profile?.profile_completion
      ? `${profile.profile_completion}%`
      : "--";

  const topSkills =
    latestAssessment?.category_scores
      ? Object.entries(
          latestAssessment.category_scores
        )
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([category]) =>
            careerMap[category] || category
          )
      : [];

  if (loading) {
    return (
      <MainLayout>
        <DashboardSkeleton />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="fade-in">
        <div className="hero-section">
          <div>
            <h1>Welcome Back 👋</h1>

            <p>
              Your personalized career dashboard —
              insights, trends and AI guidance.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              gap: "12px"
            }}
          >
            <button
              className="action-btn"
              onClick={() =>
                window.location.assign("/assessment")
              }
            >
              Take Assessment
            </button>

            <button
              className="predict-btn"
              onClick={() =>
                window.location.assign(
                  "/recommendations"
                )
              }
            >
              Explore Careers
            </button>
          </div>
        </div>

        <div className="cards">
          <StatCard
            title="Assessment Score"
            value={assessmentScore}
          />

          <StatCard
            title="Wellness Score"
            value={wellnessScore}
          />

          <StatCard
            title="Career Match"
            value={careerMatch}
          />

          <StatCard
            title="Profile Completion"
            value={profileCompletion}
          />
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card">
            <h2>Career Prediction</h2>

            <h1>{careerMatch}</h1>

            <p>
              Based on your latest assessment,
              wellness score and profile.
            </p>

            {topSkills.length > 0 && (
              <p>
                Strongest areas:
                {" "}
                {topSkills.join(", ")}
              </p>
            )}
          </div>

          <div className="dashboard-card">
            <h2>Recent Assessment</h2>

            {latestAssessment ? (
              <>
                <p>
                  Score:
                  {" "}
                  {latestAssessment.percentage}%
                </p>

                <p>
                  Date:
                  {" "}
                  {new Date(
                    latestAssessment.created_at
                  ).toLocaleDateString()}
                </p>

                <p>
                  Career Fit:
                  {" "}
                  {careerMatch}
                </p>
              </>
            ) : (
              <p>No assessments found.</p>
            )}
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card">
            <h2>Assessment Trend</h2>

            {history.length > 0 ? (
              <TimeSeriesChart
                dataPoints={history.map((item) => ({
                  created_at: item.created_at,
                  value: item.percentage
                }))}
                label="Assessment %"
              />
            ) : (
              <p>No data available.</p>
            )}
          </div>

          <div className="dashboard-card">
            <h2>Wellness Trend</h2>

            {wellnessHistory.length > 0 ? (
              <TimeSeriesChart
                dataPoints={wellnessHistory.map(
                  (item) => ({
                    created_at: item.created_at,
                    value:
                      item.wellness_index ||
                      item.mood_score
                  })
                )}
                label="Wellness"
                color="rgba(236,72,153,0.8)"
              />
            ) : (
              <p>No wellness history found.</p>
            )}
          </div>
        </div>

        <div className="dashboard-card">
          <h2>Category Strengths</h2>

          {latestAssessment?.category_scores ? (
            <>
              <CategoryBar
                categories={
                  latestAssessment.category_scores
                }
              />

              <div
                style={{
                  marginTop: "20px"
                }}
              >
                {Object.entries(
                  latestAssessment.category_scores
                ).map(([category, score]) => (
                  <div
                    key={category}
                    className="category-row"
                  >
                    <div className="category-row-header">
                      <span>{category}</span>
                      <span>{score}</span>
                    </div>

                    <div className="category-bar">
                      <div
                        className="category-fill"
                        style={{
                          width: `${Math.min(
                            score * 5,
                            100
                          )}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p>No category data available.</p>
          )}
        </div>

        <div className="dashboard-card">
          <h2>EduPath Insights</h2>

          <p>✓ Career Match: {careerMatch}</p>
          <p>✓ Assessment Completed</p>
          <p>✓ Wellness Evaluation Available</p>
          <p>✓ AI Career Guidance Ready</p>
        </div>
      </div>
    </MainLayout>
  );
}

export default Dashboard;

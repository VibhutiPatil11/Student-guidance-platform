import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { getProfile, saveProfile } from "../services/profileService";
import "../styles/profile.css";
function Profile() {
  const navigate = useNavigate();
  const storedUser = window.localStorage.getItem("edupath_user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const [profile, setProfile] = useState({
    full_name: "",
    age: "",
    grade: "",
    school: "",
    interests: "",
    career_goal: "",
    skills: "",
    goals: "",
    gpa: "",
    preferred_industries: "",
    learning_style: "",
    contact_email: ""
  });
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }

    const loadProfile = async () => {
      const response = await getProfile(user.id);
      if (response.success) {
        setProfile(response.profile);
        setProfileCompletion(response.profile.profile_completion || 0);
      }
      setLoading(false);
    };

    loadProfile();
  }, [navigate, user]);

  const handleChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    const response = await saveProfile({ user_id: user.id, ...profile });
    if (response.success) {
      setProfileCompletion(response.profile_completion || 0);
      alert("Profile saved successfully.");
    } else {
      alert(response.message || "Unable to save profile.");
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="profile-page">
          <p>Loading profile...</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="profile-page">
        <div className="profile-header">
          <div>
            <p className="eyebrow">Student Profile</p>
            <h1>Personal Information</h1>
            <p className="profile-description">
              Keep your student profile updated so EduPath can personalize assessments, recommendations, and AI guidance.
            </p>
          </div>
          <div className="profile-progress-card">
            <p className="card-label">Profile Completion</p>
            <h2>{profileCompletion}%</h2>
          </div>
        </div>

        <div className="profile-form-grid">
          <div className="profile-card profile-form-card">
            <label>
              Full Name
              <input
                type="text"
                value={profile.full_name}
                onChange={(e) => handleChange("full_name", e.target.value)}
              />
            </label>

            <label>
              Age
              <input
                type="text"
                value={profile.age}
                onChange={(e) => handleChange("age", e.target.value)}
              />
            </label>

            <label>
              Grade
              <input
                type="text"
                value={profile.grade}
                onChange={(e) => handleChange("grade", e.target.value)}
              />
            </label>

            <label>
              School
              <input
                type="text"
                value={profile.school}
                onChange={(e) => handleChange("school", e.target.value)}
              />
            </label>

            <label>
              Interests
              <input
                type="text"
                value={profile.interests}
                onChange={(e) => handleChange("interests", e.target.value)}
              />
            </label>

            <label>
              Career Goal
              <input
                type="text"
                value={profile.career_goal}
                onChange={(e) => handleChange("career_goal", e.target.value)}
              />
            </label>

            <label>
              Skills (comma separated)
              <input
                type="text"
                value={profile.skills}
                onChange={(e) => handleChange("skills", e.target.value)}
              />
            </label>

            <label>
              Short-term Goals
              <input
                type="text"
                value={profile.goals}
                onChange={(e) => handleChange("goals", e.target.value)}
              />
            </label>

            <label>
              GPA / Grade Point
              <input
                type="text"
                value={profile.gpa}
                onChange={(e) => handleChange("gpa", e.target.value)}
              />
            </label>

            <label>
              Preferred Industries
              <input
                type="text"
                value={profile.preferred_industries}
                onChange={(e) => handleChange("preferred_industries", e.target.value)}
              />
            </label>

            <label>
              Learning Style
              <input
                type="text"
                value={profile.learning_style}
                onChange={(e) => handleChange("learning_style", e.target.value)}
              />
            </label>

            <label>
              Contact Email
              <input
                type="email"
                value={profile.contact_email}
                onChange={(e) => handleChange("contact_email", e.target.value)}
              />
            </label>

            <button className="action-btn" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>

          <div className="profile-card profile-summary-card">
            <h2>Profile Summary</h2>
            <p><strong>Name:</strong> {profile.full_name || "Not set"}</p>
            <p><strong>Age:</strong> {profile.age || "Not set"}</p>
            <p><strong>Grade:</strong> {profile.grade || "Not set"}</p>
            <p><strong>School:</strong> {profile.school || "Not set"}</p>
            <p><strong>Interests:</strong> {profile.interests || "Not set"}</p>
            <p><strong>Career Goal:</strong> {profile.career_goal || "Not set"}</p>
            <p><strong>Skills:</strong> {profile.skills || "Not set"}</p>
            <p><strong>Short-term Goals:</strong> {profile.goals || "Not set"}</p>
            <p><strong>GPA:</strong> {profile.gpa || "Not set"}</p>
            <p><strong>Preferred Industries:</strong> {profile.preferred_industries || "Not set"}</p>
            <p><strong>Learning Style:</strong> {profile.learning_style || "Not set"}</p>
            <p><strong>Contact:</strong> {profile.contact_email || "Not set"}</p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default Profile;

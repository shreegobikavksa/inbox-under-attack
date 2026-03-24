import React, { useEffect, useState } from "react";
import { auth, db } from "./firebase";
import { ref, onValue } from "firebase/database";
import { signOut } from "firebase/auth";
import { getErrorMessage, logError } from "./utils/errorHandler";

function Dashboard({ startGame }) {
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const userRef = ref(db, "users/" + auth.currentUser.uid);

    const unsubscribe = onValue(
      userRef,
      (snapshot) => {
        try {
          const data = snapshot.val();
          if (data) {
            setUserData(data);
          }
          setError("");
        } catch (err) {
          logError(err, "Dashboard/Load");
          setError("Failed to load user data.");
        }
      },
      (error) => {
        logError(error, "Dashboard/Listener");
        setError(getErrorMessage(error));
      }
    );

    // Cleanup: unsubscribe from listener when component unmounts
    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      logError(err, "Dashboard/Logout");
      setError(`Logout failed: ${getErrorMessage(err)}`);
    }
  };

  const level = (() => {
    if (!userData?.bestScore) return 1;
    const score = userData.bestScore;
    if (score > 1600) return 12;
    if (score > 1350) return 10;
    if (score > 1100) return 8;
    if (score > 850) return 6;
    if (score > 550) return 4;
    return 2;
  })();

  return (
    <div className="dashboard">
      <h2>🛡️ Inbox Under Attack</h2>

      {error && <div className="error-message">⚠️ {error}</div>}

      <div className="stat-card" style={{ marginBottom: "14px" }}>
        <p style={{ marginBottom: "10px", color: "#93c5fd" }}>User</p>
        <h3 style={{ margin: 0 }}>{auth.currentUser.email}</h3>
      </div>

      <div className="dashboard-grid">
        <div className="stat-card">
          <h3>Level</h3>
          <p>{level}</p>
        </div>

        <div className="stat-card">
          <h3>Best Score</h3>
          <p>{userData ? userData.bestScore || 0 : 0}</p>
        </div>

        <div className="stat-card">
          <h3>Streak</h3>
          <p>{userData?.stats?.bestStreak ?? 0} 🔥</p>
        </div>

        <div className="stat-card">
          <h3>Rank</h3>
          <p>{userData?.rank ?? "#--"}</p>
        </div>
      </div>

      {userData?.stats && (
        <div className="dashboard-grid" style={{ marginTop: "12px" }}>
          <div className="stat-card">
            <h3>Total Games</h3>
            <p>{userData.stats.totalGames}</p>
          </div>
          <div className="stat-card">
            <h3>Accuracy</h3>
            <p>{userData.stats.averageAccuracy ?? 0}%</p>
          </div>
          <div className="stat-card">
            <h3>Avg Score</h3>
            <p>{userData.stats.averageScore ?? 0}</p>
          </div>
          <div className="stat-card">
            <h3>Lessons</h3>
            <p>{userData.stats.achievements?.length ?? 0}</p>
          </div>
        </div>
      )}

      <div className="button-row">
        <button onClick={startGame}>🎮 Start New Challenge</button>
        <button onClick={logout}>🚪 Logout</button>
      </div>
    </div>
  );
}

export default Dashboard;
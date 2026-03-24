import React, { useEffect, useState } from "react";
import { db } from "./firebase";
import { ref, onValue } from "firebase/database";
import { getErrorMessage, logError } from "./utils/errorHandler";

function Leaderboard() {
  const [scores, setScores] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const usersRef = ref(db, "users");
    const unsubscribe = onValue(
      usersRef,
      (snapshot) => {
        try {
          const data = snapshot.val();
          if (data) {
            const scoreList = Object.values(data)
              .filter((user) => user.bestScore)
              .map((user) => ({
                name: user.name || "Anonymous",
                bestScore: user.bestScore,
                averageAccuracy: user.stats?.averageAccuracy || 0,
                totalGames: user.stats?.totalGames || 0
              }))
              .sort((a, b) => b.bestScore - a.bestScore);
            setScores(scoreList);
          }
          setError("");
        } catch (err) {
          logError(err, "Leaderboard/Load");
          setError("Failed to load leaderboard.");
        }
      },
      (error) => {
        logError(error, "Leaderboard/Listener");
        setError(getErrorMessage(error));
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <div className="leaderboard">
      <h2>🏆 Leaderboard</h2>
      {error && <div style={{ color: "#ff6b6b", marginBottom: "15px", fontWeight: "bold" }}>⚠️ {error}</div>}
      {scores.length === 0 && !error && <p style={{ color: "#666" }}>Loading leaderboard...</p>}
      {scores.map((user, index) => (
        <div key={index} style={{ marginBottom: "10px", textAlign: "left", fontSize: "14px" }}>
          <p>
            <strong>{index + 1}. {user.name}</strong> — Score: {user.bestScore}
          </p>
          <p style={{ margin: "0", color: "#aaa", fontSize: "12px" }}>
            Accuracy: {user.averageAccuracy}% | Games: {user.totalGames}
          </p>
        </div>
      ))}
    </div>
  );
}

export default Leaderboard;
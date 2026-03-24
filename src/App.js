import React, { useEffect, useState } from "react";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import Login from "./Login";
import Game from "./Game";
import Leaderboard from "./Leaderboard";
import Dashboard from "./Dashboard";
import "./style.css";

function App() {
  const [user, setUser] = useState(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
  }, []);

  if (!user) return <Login />;

  return (
    <div className="app">
      <h1>📧 Inbox Under Attack</h1>
      <p style={{ marginTop: 0, marginBottom: 10, color: "#cbd5e1" }}>
        Real-time phishing survival training
      </p>

      {!play ? (
        <Dashboard startGame={() => setPlay(true)} />
      ) : (
        <>
          <Game />
          <div className="button-row" style={{ justifyContent: "center", marginTop: "16px" }}>
            <button onClick={() => setPlay(false)}>⬅ Back to Dashboard</button>
            <button onClick={() => setPlay(false)}>🏆 View Leaderboard</button>
          </div>
          <Leaderboard />
        </>
      )}
    </div>
  );
}

export default App;
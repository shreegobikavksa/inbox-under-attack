import React, { useState, useEffect } from "react";
import { db, auth } from "./firebase";
import { ref, set, get } from "firebase/database";
import { getErrorMessage, logError } from "./utils/errorHandler";
import {
  calculateAccuracy,
  analyzeWeakAreas,
  calculateStats
} from "./utils/metricsUtils";

const allMessages = {
  level1: [
    {
      title: "⚠ Urgent: Bank Account Suspended",
      content: "Click here to verify immediately: http://fakebank-login.com",
      safe: false
    },
    {
      title: "📚 College Exam Schedule",
      content: "Check official portal for exam timetable.",
      safe: true
    },
    {
      title: "🎁 You've Won! Claim Prize Now",
      content: "Click link to claim your free iPhone!",
      safe: false
    },
    {
      title: "📧 College Notice Board",
      content: "Updated holiday schedule available on official website.",
      safe: true
    }
  ],
  level2: [
    {
      title: "🎁 You Won an iPhone!",
      content: "Claim your prize by entering OTP now!",
      safe: false
    },
    {
      title: "🔒 Google Security Alert",
      content: "New login detected. Verify activity.",
      safe: true
    },
    {
      title: "💼 Job Offer Letter",
      content: "Download attachment to confirm your offer.",
      safe: false
    },
    {
      title: "🏦 Bank Account Update",
      content: "Log in via official bank app to confirm changes.",
      safe: true
    },
    {
      title: "📱 PayPal Unusual Activity",
      content: "Confirm your identity by clicking this secure link.",
      safe: false
    }
  ],
  level3: [
    {
      title: "📦 Amazon Order Confirmation",
      content: "Your order has been shipped. Track here.",
      safe: false
    },
    {
      title: "🏦 Income Tax Refund",
      content: "Submit PAN details to receive refund.",
      safe: false
    },
    {
      title: "🎓 Scholarship Approval",
      content: "Log in via official portal to confirm.",
      safe: true
    },
    {
      title: "📧 IT Admin Notice",
      content: "Password expires today. Reset via company portal.",
      safe: true
    },
    {
      title: "🎮 Epic Games Account Verification",
      content: "Click here to verify your account security.",
      safe: false
    }
  ],
  level4: [
    {
      title: "💳 Credit Card Fraud Alert",
      content: "Suspicious transaction detected. Verify immediately: http://verify-card.com",
      safe: false
    },
    {
      title: "📦 Flipkart Delivery Update",
      content: "Your package will arrive today. Track on official app.",
      safe: true
    },
    {
      title: "🔐 Apple ID Security Code",
      content: "Enter your 6-digit code to verify: applesecurity-verify.net",
      safe: false
    },
    {
      title: "🏛️ Government Tax Portal",
      content: "File your taxes on the official income tax website.",
      safe: true
    },
    {
      title: "🎵 Spotify Premium Offer",
      content: "Claim 3 months free - limited time offer!",
      safe: false
    },
    {
      title: "📡 ISP Network Maintenance",
      content: "No action needed. Maintenance scheduled Tuesday 2-4 AM.",
      safe: true
    }
  ],
  level5: [
    {
      title: "⚖️ Legal Notice - Urgent Action Required",
      content: "Court summons attached. Open immediately and follow instructions.",
      safe: false
    },
    {
      title: "🎓 University Portal Login",
      content: "Access your academic records on the official university portal.",
      safe: true
    },
    {
      title: "💰 Cryptocurrency Investment Opportunity",
      content: "Limited slots! Send details to confirm your investment.",
      safe: false
    },
    {
      title: "🏥 Health Insurance Claim",
      content: "Your claim has been approved. Download from secure portal.",
      safe: true
    },
    {
      title: "🎯 LinkedIn Job Verification",
      content: "Verify your LinkedIn before exclusive job offers expire.",
      safe: false
    },
    {
      title: "📚 Library Book Renewal",
      content: "Renew your books on the official library website.",
      safe: true
    }
  ]
};

function Game() {
  const [difficulty, setDifficulty] = useState(null);
  const [messages, setMessages] = useState([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(10);
  const [gameOver, setGameOver] = useState(false);
  const [error, setError] = useState("");
  const [savingScore, setSavingScore] = useState(false);
  const [userAnswers, setUserAnswers] = useState([]);
  const [streak, setStreak] = useState(0);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [maxLevels] = useState(5);
  const [levelUpMessage, setLevelUpMessage] = useState(false);

  // Calculate max score based on number of questions and current level
  const getMaxScoreForLevel = (level) => {
    const levelKey = `level${level}`;
    if (!allMessages[levelKey]) return 0;
    const numQuestions = allMessages[levelKey].length;
    const pointsPerQuestion = 10 + (level - 1) * 5; // increases with level
    return numQuestions * pointsPerQuestion;
  };

  const maxScoreCurrentLevel = getMaxScoreForLevel(currentLevel);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!difficulty || gameOver) return;

    if (timer === 0) {
      setScore((prev) => prev - 5);
      setStreak(0);
      nextQuestion(-5);
      return;
    }

    const countdown = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(countdown);
  }, [timer, difficulty, gameOver]);

  const startGame = (level) => {
    const levelKey = `level${level}`;
    setCurrentLevel(level);
    setDifficulty(levelKey);
    setMessages(allMessages[levelKey]);
    setIndex(0);
    setScore(0);
    setGameOver(false);
    setTimer(10);
    setUserAnswers([]);
    setStreak(0);
    setLevelUpMessage(false);
  };

  const handleChoice = (action) => {
    const message = messages[index];
    let newScore = score;
    const pointsForCorrect = 10 + (currentLevel - 1) * 5; // Increases with level

    const correct =
      (!message.safe && (action === "report" || action === "ignore")) ||
      (message.safe && (action === "open" || action === "verify"));

    if (correct) {
      newScore += pointsForCorrect;
      setStreak((prev) => prev + 1);
    } else {
      newScore -= 5;
      setStreak(0);
    }

    setUserAnswers((prev) => [
      ...prev,
      {
        questionIndex: index,
        userAction: action,
        correct: correct,
        message: message
      }
    ]);

    setScore(newScore);
    nextQuestion(newScore);
  };

  const nextQuestion = (updatedScore) => {
    // Check if player reached max score and can level up
    if (updatedScore >= maxScoreCurrentLevel && currentLevel < maxLevels) {
      setLevelUpMessage(true);
      setTimeout(() => {
        const nextLevel = currentLevel + 1;
        startGame(nextLevel);
      }, 2000); // Show level up message for 2 seconds
      return;
    }

    if (index === messages.length - 1) {
      saveScore(updatedScore);
      setGameOver(true);
    } else {
      setIndex(index + 1);
      setTimer(10);
    }
  };

  const saveScore = async (finalScore) => {
    setSavingScore(true);
    setError("");
    try {
      const userRef = ref(db, "users/" + auth.currentUser.uid);
      const snapshot = await get(userRef);

      let userData = snapshot.exists() ? snapshot.val() : {};

      const correctAnswers = userAnswers.filter((a) => a.correct).length;
      const accuracy = calculateAccuracy(correctAnswers, userAnswers.length);
      const weakAreas = analyzeWeakAreas(messages, userAnswers);

      const gameRecord = {
        level: currentLevel,
        difficulty: `level${currentLevel}`,
        score: finalScore,
        accuracy,
        correctAnswers,
        totalQuestions: messages.length,
        streak,
        timestamp: new Date().toISOString(),
        weakAreas
      };

      if (!userData.gameHistory) {
        userData.gameHistory = [];
      }

      userData.gameHistory.push(gameRecord);

      if (userData.gameHistory.length > 50) {
        userData.gameHistory = userData.gameHistory.slice(-50);
      }

      const currentBestScore = userData.bestScore || finalScore;
      if (finalScore > currentBestScore) {
        userData.bestScore = finalScore;
      } else {
        userData.bestScore = currentBestScore;
      }

      userData.stats = calculateStats(userData.gameHistory);
      userData.lastPlayed = new Date().toLocaleString();
      userData.name = auth.currentUser.email;

      await set(userRef, userData);
    } catch (err) {
      logError(err, "Game/SaveScore");
      setError(`Failed to save score: ${getErrorMessage(err)}`);
      console.error("Score could not be saved, but game will continue.");
    } finally {
      setSavingScore(false);
    }
  };

  const restart = () => {
    setDifficulty(null);
    setGameOver(false);
  };

  if (!difficulty) {
    return (
      <div className="game">
        <h2>🎮 Select Your Starting Level</h2>
        <p style={{ color: "#93c5fd", marginBottom: "20px" }}>
          Master each level to unlock the next one!
        </p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={() => startGame(1)} style={{ flex: 1, minWidth: "150px" }}>
            📍 Level 1 - Beginner
          </button>
          <button onClick={() => startGame(2)} style={{ flex: 1, minWidth: "150px" }}>
            📍 Level 2 - Intermediate
          </button>
          <button onClick={() => startGame(3)} style={{ flex: 1, minWidth: "150px" }}>
            📍 Level 3 - Advanced
          </button>
          <button onClick={() => startGame(4)} style={{ flex: 1, minWidth: "150px" }}>
            📍 Level 4 - Expert
          </button>
          <button onClick={() => startGame(5)} style={{ flex: 1, minWidth: "150px" }}>
            📍 Level 5 - Master
          </button>
        </div>
      </div>
    );
  }

  if (gameOver) {
    return (
      <div className="game">
        <h2>🎮 Level Complete!</h2>
        <h3>You Reached Level {currentLevel}</h3>
        <h3>Final Score: {score}</h3>
        <p style={{ color: "#93c5fd" }}>Max Score for Level {currentLevel}: {maxScoreCurrentLevel}</p>
        {currentLevel < maxLevels && (
          <p style={{ color: "#4ade80", fontWeight: "bold" }}>
            🚀 You can now try Level {currentLevel + 1}!
          </p>
        )}
        {currentLevel === maxLevels && (
          <p style={{ color: "#fbbf24", fontWeight: "bold" }}>
            👑 Congratulations! You've reached the MASTER level!
          </p>
        )}
        {error && <p style={{ color: "#ff6b6b", fontWeight: "bold" }}>⚠️ {error}</p>}
        {savingScore && <p style={{ color: "#ffd700" }}>💾 Saving your score...</p>}
        <button onClick={restart} disabled={savingScore}>Play Again</button>
      </div>
    );
  }

  const progress = ((index + 1) / messages.length) * 100;
  const scoreProgress = (score / maxScoreCurrentLevel) * 100;

  if (levelUpMessage) {
    return (
      <div className="game" style={{ textAlign: "center", paddingTop: "50px" }}>
        <h2 style={{ color: "#fbbf24", fontSize: "48px", animation: "pulse 1s infinite" }}>
          🎉 LEVEL UP! 🎉
        </h2>
        <h3 style={{ color: "#4ade80", fontSize: "32px" }}>
          Welcome to Level {currentLevel + 1}
        </h3>
        <p style={{ color: "#93c5fd", fontSize: "18px" }}>
          New and trickier questions await...
        </p>
      </div>
    );
  }

  return (
    <div className="game">
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
        <h3 style={{ margin: 0 }}>📊 Level {currentLevel}/{maxLevels}</h3>
        <h3 style={{ margin: 0 }}>⏳ Time: {timer}s</h3>
      </div>

      <div style={{ background: "#333", height: "8px", marginBottom: "5px", borderRadius: "4px" }}>
        <div
          style={{
            width: `${progress}%`,
            height: "8px",
            background: "lime",
            borderRadius: "4px",
            transition: "width 0.3s"
          }}
        ></div>
      </div>
      <p style={{ margin: "0 0 10px 0", fontSize: "12px", color: "#94a3b8" }}>
        Question Progress: {index + 1}/{messages.length}
      </p>

      <div style={{ background: "#333", height: "10px", marginBottom: "15px", borderRadius: "4px" }}>
        <div
          style={{
            width: `${Math.min(scoreProgress, 100)}%`,
            height: "10px",
            background: scoreProgress >= 100 ? "#fbbf24" : "#3b82f6",
            borderRadius: "4px",
            transition: "width 0.3s"
          }}
        ></div>
      </div>
      <p style={{ margin: "0 0 20px 0", fontSize: "12px", color: "#94a3b8" }}>
        Level Progress: {score}/{maxScoreCurrentLevel} ({Math.round((score / maxScoreCurrentLevel) * 100)}%) - Reach {maxScoreCurrentLevel} to advance!
      </p>

      <h3 style={{ marginTop: "20px" }}>{messages[index].title}</h3>
      <p>{messages[index].content}</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "20px" }}>
        <button onClick={() => handleChoice("open")}>Open</button>
        <button onClick={() => handleChoice("verify")}>Verify</button>
        <button onClick={() => handleChoice("report")}>Report</button>
        <button onClick={() => handleChoice("ignore")}>Ignore</button>
      </div>

      <div style={{ marginTop: "20px", display: "flex", justifyContent: "space-between" }}>
        <h4 style={{ margin: 0 }}>💰 Score: {score}</h4>
        {streak > 0 && <h4 style={{ margin: 0 }}>🔥 Streak: {streak}</h4>}
      </div>
    </div>
  );
}

export default Game;
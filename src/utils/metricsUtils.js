/**
 * Game metrics and history tracking utilities
 */

/**
 * Calculate accuracy percentage
 */
export const calculateAccuracy = (correct, total) => {
  if (total === 0) return 0;
  return Math.round((correct / total) * 100 * 10) / 10; // 1 decimal place
};

/**
 * Analyze game results to identify weak areas
 * @param {Array} messages - Array of message objects with correct answer tracking
 * @param {Array} answers - Array of user answers with feedback
 * @returns {Object} Weak areas analysis
 */
export const analyzeWeakAreas = (messages, userAnswers) => {
  const weakAreas = {};

  messages.forEach((message, index) => {
    // Extract category from title (simple approach)
    const category = extractCategory(message.title);
    
    if (!weakAreas[category]) {
      weakAreas[category] = { correct: 0, total: 0 };
    }

    weakAreas[category].total += 1;
    if (userAnswers[index]?.correct) {
      weakAreas[category].correct += 1;
    }
  });

  return weakAreas;
};

/**
 * Extract category from email title
 */
const extractCategory = (title) => {
  if (title.includes("Bank") || title.includes("Account")) return "banking";
  if (title.includes("Prize") || title.includes("Won")) return "prizes";
  if (title.includes("Security") || title.includes("Alert")) return "security";
  if (title.includes("Job") || title.includes("Offer")) return "jobs";
  if (title.includes("Amazon") || title.includes("Order")) return "ecommerce";
  if (title.includes("Tax") || title.includes("Refund")) return "taxes";
  if (title.includes("Scholarship") || title.includes("Exam")) return "education";
  if (title.includes("Password") || title.includes("Admin")) return "corporate";
  return "other";
};

/**
 * Calculate current streak
 */
export const calculateStreak = (gameHistory) => {
  if (!gameHistory || gameHistory.length === 0) return 0;
  
  // Sort by timestamp descending (most recent first)
  const sorted = [...gameHistory].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );

  let streak = 0;
  for (const game of sorted) {
    if (game.score >= 50) { // Consider score >= 50 as success
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
};

/**
 * Calculate overall statistics from game history
 */
export const calculateStats = (gameHistory) => {
  if (!gameHistory || gameHistory.length === 0) {
    return {
      totalGames: 0,
      averageAccuracy: 0,
      averageScore: 0,
      bestStreak: 0,
      gamesByDifficulty: { easy: 0, medium: 0, hard: 0 },
    };
  }

  const totalGames = gameHistory.length;
  const totalAccuracy = gameHistory.reduce((sum, g) => sum + (g.accuracy || 0), 0);
  const averageAccuracy = Math.round((totalAccuracy / totalGames) * 10) / 10;
  const averageScore = Math.round(
    gameHistory.reduce((sum, g) => sum + g.score, 0) / totalGames
  );

  const gamesByDifficulty = { easy: 0, medium: 0, hard: 0 };
  gameHistory.forEach((game) => {
    if (game.difficulty && gamesByDifficulty[game.difficulty] !== undefined) {
      gamesByDifficulty[game.difficulty] += 1;
    }
  });

  return {
    totalGames,
    averageAccuracy,
    averageScore,
    bestStreak: Math.max(...gameHistory.map((g) => g.streak || 0)),
    gamesByDifficulty,
  };
};

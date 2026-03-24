/**
 * Converts Firebase error codes to user-friendly messages
 * @param {Error} error - Firebase error object
 * @returns {string} User-friendly error message
 */
export const getErrorMessage = (error) => {
  if (!error || !error.code) {
    return "An unexpected error occurred. Please try again.";
  }

  const errorMessages = {
    // Auth Errors
    "auth/email-already-in-use": "This email is already registered. Please login instead.",
    "auth/weak-password": "Password must be at least 6 characters long.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/user-not-found": "No account found with this email. Please register first.",
    "auth/wrong-password": "Incorrect password. Please try again.",
    "auth/too-many-requests": "Too many login attempts. Please try again later.",
    "auth/operation-not-allowed": "Login is currently disabled. Please contact support.",
    "auth/account-exists-with-different-credential":
      "An account already exists with this email using a different login method.",

    // Database Errors
    "permission-denied": "You don't have permission to access this data. Please check your account.",
    "network-error": "Network connection failed. Please check your internet and try again.",
    "unavailable": "Service is temporarily unavailable. Please try again later.",
    "internal-error": "Internal server error. Please try again later.",
  };

  return (
    errorMessages[error.code] ||
    error.message ||
    "An unexpected error occurred. Please try again."
  );
};

/**
 * Logs errors for debugging while showing user-friendly messages
 * @param {Error} error - Error object
 * @param {string} context - Where the error occurred (for debugging)
 */
export const logError = (error, context = "Unknown") => {
  console.error(`[${context}]`, error?.code, error?.message);
  if (error?.stack) {
    console.error("Stack trace:", error.stack);
  }
};

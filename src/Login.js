import React, { useState } from "react";
import { auth } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "firebase/auth";
import { getErrorMessage, logError } from "./utils/errorHandler";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validateInputs = () => {
    if (!email || !password) {
      setError("Please enter both email and password.");
      return false;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter a valid email address.");
      return false;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return false;
    }
    return true;
  };

  const register = async () => {
    setError("");
    if (!validateInputs()) return;

    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setError(""); // Clear error on success
    } catch (err) {
      logError(err, "Login/Register");
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const login = async () => {
    setError("");
    if (!validateInputs()) return;

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setError(""); // Clear error on success
    } catch (err) {
      logError(err, "Login");
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <h2>Login / Register</h2>
      {error && <div className="error-message" style={{ color: "#ff6b6b", marginBottom: "15px", fontWeight: "bold" }}>{error}</div>}
      <input
        type="email"
        placeholder="Enter Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={loading}
      />
      <input
        type="password"
        placeholder="Enter Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={loading}
      />
      <button onClick={register} disabled={loading}>{loading ? "Please wait..." : "Register"}</button>
      <button onClick={login} disabled={loading}>{loading ? "Please wait..." : "Login"}</button>
    </div>
  );
}

export default Login;
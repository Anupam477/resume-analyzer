import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Lock,
  Mail,
  User,
} from "lucide-react";
import "./Login.css";

function GoogleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function Login() {
  const [isSignUp, setIsSignUp] = useState(false);

  // Sign In state
  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");

  // Sign Up state
  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");

  const navigate = useNavigate();

  const completeAuth = (email, name, password) => {
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail) return;

    if (cleanEmail === "admin@resume.com" && password === "admin123") {
      localStorage.setItem("userEmail", cleanEmail);
      localStorage.setItem("userName", name || "Admin");
      navigate("/admin");
    } else {
      localStorage.setItem("userEmail", cleanEmail);
      localStorage.setItem(
        "userName",
        name || cleanEmail.split("@")[0] || "Engineer"
      );
      navigate("/dashboard");
    }
  };

  const handleSignInSubmit = (e) => {
    e.preventDefault();
    completeAuth(signInEmail, "", signInPassword);
  };

  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    completeAuth(signUpEmail, signUpName, signUpPassword);
  };

  const handleDemoFill = () => {
    if (isSignUp) {
      setSignUpName("Alex Vance");
      setSignUpEmail("alex.vance@tier1.dev");
      setSignUpPassword("password123");
    } else {
      setSignInEmail("alex.vance@tier1.dev");
      setSignInPassword("password123");
    }
  };

  const handleAdminFill = () => {
    setIsSignUp(false);
    setSignInEmail("admin@resume.com");
    setSignInPassword("admin123");
  };

  return (
    <div className="liquid-auth-page">
      <div
        className={`liquid-auth-container ${isSignUp ? "right-panel-active" : ""}`}
      >
        {/* =================================================================
            1. SIGN UP FORM (Right Half — revealed when overlay slides left)
           ================================================================= */}
        <div className="liquid-form-container sign-up-container">
          <form onSubmit={handleSignUpSubmit} className="liquid-form">
            <h1 className="liquid-form-heading">Create Account</h1>
            <p className="liquid-form-sub">
              Start your AI-powered resume optimization
            </p>

            {/* Social Login Icons: Google, Apple, GitHub */}
            <div className="liquid-social-row">
              <button
                type="button"
                onClick={() => completeAuth("alex.vance@gmail.com", "Alex Vance", "oauth")}
                className="liquid-social-btn"
                title="Continue with Google"
                aria-label="Continue with Google"
              >
                <GoogleIcon />
              </button>
              <button
                type="button"
                onClick={() => completeAuth("alex.vance@icloud.com", "Alex Vance", "oauth")}
                className="liquid-social-btn"
                title="Continue with Apple"
                aria-label="Continue with Apple"
              >
                <AppleIcon />
              </button>
              <button
                type="button"
                onClick={() => completeAuth("alex.vance@github.dev", "Alex Vance", "oauth")}
                className="liquid-social-btn"
                title="Continue with GitHub"
                aria-label="Continue with GitHub"
              >
                <GitHubIcon />
              </button>
            </div>

            <span className="liquid-divider-text">OR USE YOUR EMAIL</span>

            <div className="liquid-input-group">
              <div className="liquid-input-wrap">
                <User className="liquid-input-icon" />
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={signUpName}
                  onChange={(e) => setSignUpName(e.target.value)}
                  className="liquid-input"
                />
              </div>

              <div className="liquid-input-wrap">
                <Mail className="liquid-input-icon" />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  className="liquid-input"
                />
              </div>

              <div className="liquid-input-wrap">
                <Lock className="liquid-input-icon" />
                <input
                  type="password"
                  required
                  placeholder="Password"
                  value={signUpPassword}
                  onChange={(e) => setSignUpPassword(e.target.value)}
                  className="liquid-input"
                />
              </div>
            </div>

            <button type="submit" className="liquid-submit-btn">
              <span>Create Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsSignUp(false)}
              className="liquid-mobile-switch"
            >
              Already have an account? Sign In
            </button>
          </form>
        </div>

        {/* =================================================================
            2. SIGN IN FORM (Left Half — visible by default)
           ================================================================= */}
        <div className="liquid-form-container sign-in-container">
          <form onSubmit={handleSignInSubmit} className="liquid-form">
            <h1 className="liquid-form-heading">Sign In</h1>
            <p className="liquid-form-sub">
              Access your saved resumes &amp; job matches
            </p>

            {/* Social Login Icons: Google, Apple, GitHub */}
            <div className="liquid-social-row">
              <button
                type="button"
                onClick={() => completeAuth("alex.vance@gmail.com", "Alex Vance", "oauth")}
                className="liquid-social-btn"
                title="Continue with Google"
                aria-label="Continue with Google"
              >
                <GoogleIcon />
              </button>
              <button
                type="button"
                onClick={() => completeAuth("alex.vance@icloud.com", "Alex Vance", "oauth")}
                className="liquid-social-btn"
                title="Continue with Apple"
                aria-label="Continue with Apple"
              >
                <AppleIcon />
              </button>
              <button
                type="button"
                onClick={() => completeAuth("alex.vance@github.dev", "Alex Vance", "oauth")}
                className="liquid-social-btn"
                title="Continue with GitHub"
                aria-label="Continue with GitHub"
              >
                <GitHubIcon />
              </button>
            </div>

            <span className="liquid-divider-text">OR USE YOUR EMAIL</span>

            <div className="liquid-input-group">
              <div className="liquid-input-wrap">
                <Mail className="liquid-input-icon" />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  className="liquid-input"
                />
              </div>

              <div className="liquid-input-wrap">
                <Lock className="liquid-input-icon" />
                <input
                  type="password"
                  required
                  placeholder="Password"
                  value={signInPassword}
                  onChange={(e) => setSignInPassword(e.target.value)}
                  className="liquid-input"
                />
              </div>
            </div>

            <div className="liquid-helper-links">
              <button
                type="button"
                onClick={handleDemoFill}
                className="liquid-helper-btn"
              >
                Quick Demo Fill
              </button>
              <button
                type="button"
                onClick={handleAdminFill}
                className="liquid-helper-btn muted"
              >
                Admin (admin123)
              </button>
            </div>

            <button type="submit" className="liquid-submit-btn">
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsSignUp(true)}
              className="liquid-mobile-switch"
            >
              Don&apos;t have an account? Sign Up
            </button>
          </form>
        </div>

        {/* =================================================================
            3. LIQUID SLIDING OVERLAY PANEL
           ================================================================= */}
        <div className="liquid-overlay-container">
          <div className="liquid-overlay">
            {/* Overlay Left (Shown when Sign Up is active) */}
            <div className="liquid-overlay-panel liquid-overlay-left">
              <h2 className="liquid-overlay-title">Welcome Back!</h2>
              <p className="liquid-overlay-text">
                To keep connected with your ATS scores &amp; personalized job matches, please sign in with your account.
              </p>
              <button
                type="button"
                className="liquid-ghost-btn"
                onClick={() => setIsSignUp(false)}
              >
                Sign In
              </button>
            </div>

            {/* Overlay Right (Shown when Sign In is active) */}
            <div className="liquid-overlay-panel liquid-overlay-right">
              <h2 className="liquid-overlay-title">Hello, Friend!</h2>
              <p className="liquid-overlay-text">
                Enter your personal details and start your AI resume analysis &amp; job discovery journey.
              </p>
              <button
                type="button"
                className="liquid-ghost-btn"
                onClick={() => setIsSignUp(true)}
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;

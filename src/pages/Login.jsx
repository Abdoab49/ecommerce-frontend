import React, { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import styles from "./Login.module.css";

const API = "https://backend-3lyx.onrender.com/api";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="19" height="19" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.7c3.9-3.6 6-8.8 6-14.9z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5c-1.8 1.2-4.1 2-6.8 2-5.3 0-9.8-3.6-11.4-8.4H5.7v5.2A20 20 0 0 0 24 44z"
      />
      <path
        fill="#FBBC05"
        d="M12.6 27.7a12 12 0 0 1 0-7.5V15H5.7a20 20 0 0 0 0 18z"
      />
      <path
        fill="#EA4335"
        d="M24 12c3 0 5.7 1 7.8 3.1l5.9-5.9A19.7 19.7 0 0 0 24 4 20 20 0 0 0 5.7 15l6.9 5.2C14.2 15.6 18.7 12 24 12z"
      />
    </svg>
  );
}

function FieldIcon({ type }) {
  if (type === "user") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </svg>
    );
  }

  if (type === "phone") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6.5 3.5h3l1.7 4.2-2 1.7a14 14 0 0 0 5.4 5.4l1.7-2 4.2 1.7v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z" />
      </svg>
    );
  }

  if (type === "lock") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4.5" y="10" width="15" height="10.5" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m5 7 7 5.5L19 7" />
    </svg>
  );
}

function EyeIcon({ visible }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.6" />
      {!visible && <path d="m4 4 16 16" />}
    </svg>
  );
}

function MembersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 20v-1.5a4.5 4.5 0 0 1 4.5-4.5h2a4.5 4.5 0 0 1 4.5 4.5V20" />
      <path d="M16 5.5a3 3 0 0 1 0 5.8M17 14a4.5 4.5 0 0 1 3.5 4.4V20" />
    </svg>
  );
}

function ReviewIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 5.5h16v11H11l-4 3v-3H4z" />
      <path d="M8 9h8M8 12.5h5" />
    </svg>
  );
}

function OfferIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7.5h16v12H4z" />
      <path d="M4 11h16M8 7.5V5h8v2.5M8 14.5h3M8 17h6" />
    </svg>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const isSignup = location.pathname.replace(/\/+$/, "") === "/signup";

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupFullName, setSignupFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirm, setSignupConfirm] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    setShowPassword(false);
  }, [isSignup]);

  const saveUserSession = (data, destination = "/orders") => {
    if (!data?.userId || !data?.user) {
      setError("Invalid server response.");
      return;
    }

    localStorage.setItem("lanada_user_id", data.userId);
    localStorage.setItem("lanada_user", JSON.stringify(data.user));

    if (Object.prototype.hasOwnProperty.call(data, "giveaway")) {
      if (data.giveaway) {
        localStorage.setItem(
          "lanada_giveaway_reward",
          JSON.stringify(data.giveaway)
        );
      } else {
        localStorage.removeItem("lanada_giveaway_reward");
      }

      if (!data.giveawaySessionToken) {
        localStorage.removeItem("lanada_giveaway_session_token");
      }
    }

    if (data.giveawaySessionToken) {
      localStorage.setItem(
        "lanada_giveaway_session_token",
        data.giveawaySessionToken
      );
    }

    window.dispatchEvent(new Event("userChanged"));
    window.dispatchEvent(new Event("lanada-giveaway-updated"));
    window.dispatchEvent(new Event("giveawayRewardUpdated"));

    navigate(destination);
  };

  const authenticate = async (path, body, fallbackMessage, destination) => {
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/auth/${path}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || fallbackMessage);
        return;
      }

      saveUserSession(data, destination);
    } catch (err) {
      console.error(`Auth error (${path}):`, err);
      setError("Connection problem. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = (tokenResponse) => {
    const credential =
      tokenResponse?.credential ||
      tokenResponse?.id_token ||
      tokenResponse?.access_token;

    if (!credential) {
      setError("Google authentication token was not received.");
      return;
    }

    authenticate("google", { credential }, "Google login failed.", "/");
  };

  const googleLogin = useGoogleLogin({
    flow: "implicit",
    prompt: "select_account",
    onSuccess: handleGoogleSuccess,
    onError: () => setError("Google login failed. Please try again."),
    onNonOAuthError: () =>
      setError("Google sign-in window was closed or blocked."),
  });

  const handleLogin = (event) => {
    event.preventDefault();

    authenticate(
      "login",
      {
        email: loginEmail.trim(),
        password: loginPassword,
      },
      "Incorrect email or password.",
      "/orders"
    );
  };

  const handleSignup = (event) => {
    event.preventDefault();
    setError("");

    if (signupFullName.trim().length < 3) {
      setError("Full name must contain at least 3 characters.");
      return;
    }

    if (signupPassword.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (signupPassword !== signupConfirm) {
      setError("Passwords do not match.");
      return;
    }

    authenticate(
      "signup",
      {
        email: signupEmail.trim(),
        password: signupPassword,
        fullName: signupFullName.trim(),
        phone: signupPhone.trim(),
      },
      "Could not create your account.",
      "/orders"
    );
  };

  const passwordType = showPassword ? "text" : "password";

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.topbar}>
          <Link to="/" className={styles.logo} aria-label="LANADA home">
            <span className={styles.logoMark}>L</span>
            <span className={styles.logoText}>LANADA</span>
          </Link>

          <Link to="/" className={styles.backLink}>
            <span aria-hidden="true">←</span>
            Back to shop
          </Link>
        </header>

        <div className={styles.layout}>
          {/* Black editorial panel — no photo */}
          <section className={styles.visual} aria-label="LANADA membership">
            <div className={styles.visualInner}>
              <div className={styles.visualTop}>
                <span className={styles.visualBrand}>LANADA</span>
                <span className={styles.visualLabel}>THE MEMBERS EDITION</span>
              </div>

              <div className={styles.visualCopy}>
                <p className={styles.visualEyebrow}>A MORE PERSONAL EDIT</p>

                <h1 className={styles.visualTitle}>
                  Style that
                  <br />
                  <em>feels like you.</em>
                </h1>

                <p className={styles.visualSubtitle}>
                  Considered pieces for a wardrobe that works beyond the
                  moment.
                </p>
              </div>

              <div className={styles.featureGrid}>
                <div className={styles.featureCard}>
                  <span className={styles.featureIcon}>
                    <MembersIcon />
                  </span>
                  <span className={styles.featureText}>
                    <strong>50K+</strong>
                    <small>STYLE COMMUNITY</small>
                  </span>
                </div>

                <div className={styles.featureCard}>
                  <span className={styles.featureIcon}>
                    <ReviewIcon />
                  </span>
                  <span className={styles.featureText}>
                    <strong>4.9 / 5</strong>
                    <small>MEMBER RATING</small>
                  </span>
                </div>

                <div className={styles.featureCard}>
                  <span className={styles.featureIcon}>
                    <OfferIcon />
                  </span>
                  <span className={styles.featureText}>
                    <strong>-20%</strong>
                    <small>FIRST ORDER</small>
                  </span>
                </div>
              </div>
            </div>

            {/* Text carousel at the bottom */}
            <div className={styles.visualTicker} aria-label="LANADA collection">
              <div className={styles.tickerTrack}>
                <span>
                  LANADA — NEW ARRIVALS — MEMBERS ACCESS — EVERYDAY STYLE —
                </span>
                <span aria-hidden="true">
                  LANADA — NEW ARRIVALS — MEMBERS ACCESS — EVERYDAY STYLE —
                </span>
              </div>
            </div>
          </section>

          {/* Login / signup panel */}
          <section className={styles.panel}>
            <div className={styles.card}>
              <div className={styles.cardHead}>
                <p className={styles.kicker}>
                  {isSignup ? "JOIN THE LANADA CLUB" : "WELCOME BACK"}
                </p>

                <h2 className={styles.cardTitle}>
                  {isSignup ? "Create your account" : "Sign in"}
                </h2>

                <p className={styles.cardSubtitle}>
                  {isSignup
                    ? "Create an account for your orders, rewards and member access."
                    : "Access your account, orders and personal rewards."}
                </p>
              </div>

              <nav className={styles.tabs} aria-label="Account access">
                <Link
                  to="/login"
                  className={!isSignup ? styles.active : ""}
                  aria-current={!isSignup ? "page" : undefined}
                >
                  Sign in
                </Link>

                <Link
                  to="/signup"
                  className={isSignup ? styles.active : ""}
                  aria-current={isSignup ? "page" : undefined}
                >
                  Create account
                </Link>
              </nav>

              {!isSignup && (
                <>
                  <button
                    type="button"
                    className={styles.google}
                    disabled={loading}
                    onClick={() => {
                      setError("");
                      googleLogin();
                    }}
                  >
                    <GoogleIcon />
                    <span>Continue with Google</span>
                  </button>

                  <div className={styles.divider}>
                    <span>OR CONTINUE WITH EMAIL</span>
                  </div>
                </>
              )}

              <form
                className={styles.form}
                onSubmit={isSignup ? handleSignup : handleLogin}
              >
                {isSignup ? (
                  <div className={`${styles.formGrid} ${styles.signupGrid}`}>
                    <div className={`${styles.field} ${styles.fullField}`}>
                      <label htmlFor="signup-name">Full name</label>
                      <div className={styles.inputWrap}>
                        <FieldIcon type="user" />
                        <input
                          id="signup-name"
                          name="fullName"
                          type="text"
                          placeholder="Your full name"
                          autoComplete="name"
                          value={signupFullName}
                          onChange={(event) =>
                            setSignupFullName(event.target.value)
                          }
                          minLength={3}
                          required
                        />
                      </div>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="signup-email">Email address</label>
                      <div className={styles.inputWrap}>
                        <FieldIcon type="email" />
                        <input
                          id="signup-email"
                          name="email"
                          type="email"
                          placeholder="you@example.com"
                          autoComplete="email"
                          value={signupEmail}
                          onChange={(event) =>
                            setSignupEmail(event.target.value)
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="signup-phone">
                        Phone <span className={styles.optional}>(optional)</span>
                      </label>
                      <div className={styles.inputWrap}>
                        <FieldIcon type="phone" />
                        <input
                          id="signup-phone"
                          name="phone"
                          type="tel"
                          placeholder="+212 6XX XXX XXX"
                          autoComplete="tel"
                          value={signupPhone}
                          onChange={(event) =>
                            setSignupPhone(event.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="signup-password">Password</label>
                      <div className={styles.inputWrap}>
                        <FieldIcon type="lock" />
                        <input
                          id="signup-password"
                          name="password"
                          type={passwordType}
                          placeholder="At least 6 characters"
                          autoComplete="new-password"
                          value={signupPassword}
                          onChange={(event) =>
                            setSignupPassword(event.target.value)
                          }
                          minLength={6}
                          required
                        />
                        <button
                          type="button"
                          className={styles.passwordToggle}
                          onClick={() =>
                            setShowPassword((current) => !current)
                          }
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          <EyeIcon visible={showPassword} />
                        </button>
                      </div>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="signup-confirm">Confirm password</label>
                      <div className={styles.inputWrap}>
                        <FieldIcon type="lock" />
                        <input
                          id="signup-confirm"
                          name="confirmPassword"
                          type={passwordType}
                          placeholder="Repeat your password"
                          autoComplete="new-password"
                          value={signupConfirm}
                          onChange={(event) =>
                            setSignupConfirm(event.target.value)
                          }
                          required
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={styles.formGrid}>
                    <div className={`${styles.field} ${styles.fullField}`}>
                      <label htmlFor="login-email">Email address</label>
                      <div className={styles.inputWrap}>
                        <FieldIcon type="email" />
                        <input
                          id="login-email"
                          name="email"
                          type="email"
                          placeholder="you@example.com"
                          autoComplete="username"
                          value={loginEmail}
                          onChange={(event) =>
                            setLoginEmail(event.target.value)
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className={`${styles.field} ${styles.fullField}`}>
                      <div className={styles.labelRow}>
                        <label htmlFor="login-password">Password</label>
                        <Link to="/forgot-password">Forgot password?</Link>
                      </div>

                      <div className={styles.inputWrap}>
                        <FieldIcon type="lock" />
                        <input
                          id="login-password"
                          name="password"
                          type={passwordType}
                          placeholder="Your password"
                          autoComplete="current-password"
                          value={loginPassword}
                          onChange={(event) =>
                            setLoginPassword(event.target.value)
                          }
                          required
                        />
                        <button
                          type="button"
                          className={styles.passwordToggle}
                          onClick={() =>
                            setShowPassword((current) => !current)
                          }
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          <EyeIcon visible={showPassword} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <p className={styles.error} role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className={styles.submit}
                  disabled={loading}
                >
                  <span>
                    {loading
                      ? "Please wait..."
                      : isSignup
                        ? "Create account"
                        : "Sign in"}
                  </span>
                  <span className={styles.submitArrow} aria-hidden="true">
                    →
                  </span>
                </button>
              </form>

              <p className={styles.switchText}>
                {isSignup
                  ? "Already have an account?"
                  : "Don't have an account?"}{" "}
                <Link to={isSignup ? "/login" : "/signup"}>
                  {isSignup ? "Sign in" : "Create account"}
                </Link>
              </p>

              <p className={styles.legal}>
                By continuing, you agree to our{" "}
                <Link to="/terms">Terms</Link> and{" "}
                <Link to="/privacy">Privacy Policy</Link>.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
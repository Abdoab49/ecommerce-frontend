import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import styles from "./Login.module.css";

const API = "https://backend-3lyx.onrender.com/api";

function Icon({ name, size = 18, strokeWidth = 1.7 }) {
  let graphic;

  switch (name) {
    case "mail":
      graphic = (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </>
      );
      break;

    case "user":
      graphic = (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
        </>
      );
      break;

    case "phone":
      graphic = (
        <>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.79a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.29-1.27a2 2 0 0 1 2.11-.45c.89.34 1.83.58 2.79.7A2 2 0 0 1 22 16.92Z" />
        </>
      );
      break;

    case "lock":
      graphic = (
        <>
          <rect x="4" y="10" width="16" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 1 1 8 0v3" />
        </>
      );
      break;

    case "eye":
      graphic = (
        <>
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
          <circle cx="12" cy="12" r="2.5" />
        </>
      );
      break;

    case "eyeOff":
      graphic = (
        <>
          <path d="m3 3 18 18" />
          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M6.7 6.7C4.4 8.2 3 10.2 2 12c1.5 2.8 4.7 6 10 6 1.5 0 2.9-.3 4.1-.9" />
          <path d="M9.9 4.2A10.5 10.5 0 0 1 12 4c5.5 0 9 5 10 8-.6 1.1-1.3 2.1-2.2 3" />
        </>
      );
      break;

    case "arrow":
      graphic = (
        <>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </>
      );
      break;

    case "back":
      graphic = (
        <>
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </>
      );
      break;

    case "alert":
      graphic = (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4" />
          <path d="M12 16h.01" />
        </>
      );
      break;

    default:
      graphic = <circle cx="12" cy="12" r="8" />;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {graphic}
    </svg>
  );
}

function GoogleMark() {
  return (
    <svg
      className={styles.googleIcon}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.7-.4-4H24v7.6h11c-.5 2.5-1.9 4.5-3.9 5.9v4.9h6.3c3.7-3.4 6.2-8.4 6.2-14.4Z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.3 0 9.8-1.8 13.1-5l-6.3-4.9c-1.8 1.2-4 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H6.3v5.1C9.6 39.5 16.3 44 24 44Z"
      />
      <path
        fill="#FBBC05"
        d="M12.8 27.9a12 12 0 0 1 0-7.8V15H6.3a20 20 0 0 0 0 17.9l6.5-5Z"
      />
      <path
        fill="#EA4335"
        d="M24 11.9c2.9 0 5.4 1 7.4 2.9l5.5-5.5C33.6 6 29.2 4 24 4 16.3 4 9.6 8.5 6.3 15l6.5 5c1.6-4.7 6-8.1 11.2-8.1Z"
      />
    </svg>
  );
}

function TextField({
  id,
  name,
  label,
  type = "text",
  icon,
  value,
  onChange,
  autoComplete,
  autoCapitalize,
  inputMode,
  placeholder,
  required = true,
}) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>

      <div className={styles.inputShell}>
        <span className={styles.inputIcon}>
          <Icon name={icon} />
        </span>

        <input
          className={styles.input}
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          autoCapitalize={autoCapitalize}
          inputMode={inputMode}
          placeholder={placeholder}
          required={required}
        />
      </div>
    </div>
  );
}

function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  autoComplete,
  show,
  onToggle,
}) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>

      <div className={styles.inputShell}>
        <span className={styles.inputIcon}>
          <Icon name="lock" />
        </span>

        <input
          className={`${styles.input} ${styles.passwordInput}`}
          id={id}
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required
        />

        <button
          className={styles.passwordToggle}
          type="button"
          onClick={onToggle}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          aria-controls={id}
        >
          <Icon name={show ? "eyeOff" : "eye"} size={18} />
        </button>
      </div>
    </div>
  );
}

async function readResponseBody(response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function getApiError(payload, fallback) {
  const possibleMessages = [
    payload?.message,
    payload?.error,
    payload?.detail,
    payload?.data?.message,
  ];

  const message = possibleMessages.find(
    (item) => typeof item === "string" && item.trim()
  );

  return message ? message.trim() : fallback;
}

function valueForStorage(value) {
  if (typeof value === "string") {
    return value;
  }

  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function saveAuthSession(payload, fallbackUser = {}) {
  if (typeof window === "undefined") {
    return;
  }

  const root =
    payload && typeof payload === "object"
      ? payload
      : {};

  const data =
    root.data && typeof root.data === "object"
      ? root.data
      : root;

  const nestedUser =
    data.user ??
    root.user ??
    data.profile ??
    root.profile;

  const directUser =
    data._id || data.id || data.email
      ? data
      : null;

  const user = nestedUser ?? directUser ?? fallbackUser;

  const userId =
    user?.id ??
    user?._id ??
    user?.userId ??
    data.userId ??
    root.userId ??
    data.id ??
    root.id;

  const safeSet = (key, value) => {
    try {
      window.localStorage.setItem(key, valueForStorage(value));
    } catch {
      // Keep the authentication flow working if storage is unavailable.
    }
  };

  if (userId !== undefined && userId !== null && String(userId)) {
    safeSet("lanada_user_id", String(userId));
  }

  safeSet("lanada_user", user ?? {});

  const giveawayReward =
    data.giveawayReward ??
    data.giveaway_reward ??
    data.giveaway?.reward ??
    root.giveawayReward ??
    root.giveaway_reward ??
    root.giveaway?.reward;

  const giveawaySessionToken =
    data.giveawaySessionToken ??
    data.giveaway_session_token ??
    data.lanada_giveaway_session_token ??
    data.giveaway?.sessionToken ??
    root.giveawaySessionToken ??
    root.giveaway_session_token ??
    root.lanada_giveaway_session_token ??
    root.giveaway?.sessionToken;

  if (giveawayReward !== undefined && giveawayReward !== null) {
    safeSet("lanada_giveaway_reward", giveawayReward);
  }

  if (giveawaySessionToken) {
    safeSet("lanada_giveaway_session_token", giveawaySessionToken);
  }

  window.dispatchEvent(new Event("userChanged"));
  window.dispatchEvent(new Event("lanada-giveaway-updated"));
  window.dispatchEvent(new Event("giveawayRewardUpdated"));
}

export default function Login() {
  const location = useLocation();
  const navigate = useNavigate();

  const isSignup =
    location.pathname.replace(/\/+$/, "") === "/signup";

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupFullName, setSignupFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const googleLogin = useGoogleLogin({
    flow: "implicit",
    prompt: "select_account",

    onSuccess: async (tokenResponse) => {
      const credential =
        tokenResponse?.credential ??
        tokenResponse?.access_token;

      if (!credential) {
        setGoogleLoading(false);
        setError("Google sign-in could not be completed. Please try again.");
        return;
      }

      setError("");
      setGoogleLoading(true);

      try {
        const response = await fetch(`${API}/auth/google`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ credential }),
        });

        const result = await readResponseBody(response);

        if (!response.ok) {
          throw new Error(
            getApiError(
              result,
              "Google sign-in could not be completed. Please try again."
            )
          );
        }

        saveAuthSession(result, {});
        setGoogleLoading(false);
        navigate("/");
      } catch (requestError) {
        setGoogleLoading(false);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Google sign-in could not be completed. Please try again."
        );
      }
    },

    onError: () => {
      setGoogleLoading(false);
      setError("Google sign-in could not be completed. Please try again.");
    },
  });

  const handleGoogleClick = () => {
    if (submitting || googleLoading) {
      return;
    }

    setError("");
    setGoogleLoading(true);
    googleLogin();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (isSignup) {
      if (signupFullName.trim().length < 3) {
        setError("Please enter a name with at least 3 characters.");
        return;
      }

      if (signupPassword.length < 6) {
        setError("Your password must be at least 6 characters long.");
        return;
      }

      if (signupPassword !== confirmPassword) {
        setError("Your passwords do not match.");
        return;
      }
    }

    setSubmitting(true);

    try {
      const endpoint = isSignup ? "signup" : "login";

      const body = isSignup
        ? {
            email: signupEmail.trim(),
            password: signupPassword,
            fullName: signupFullName.trim(),
            phone: signupPhone.trim(),
          }
        : {
            email: loginEmail.trim(),
            password: loginPassword,
          };

      const response = await fetch(`${API}/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const result = await readResponseBody(response);

      if (!response.ok) {
        throw new Error(
          getApiError(
            result,
            isSignup
              ? "Your account could not be created. Please try again."
              : "Your email or password is incorrect."
          )
        );
      }

      const fallbackUser = isSignup
        ? {
            fullName: signupFullName.trim(),
            email: signupEmail.trim(),
            phone: signupPhone.trim(),
          }
        : {
            email: loginEmail.trim(),
          };

      saveAuthSession(result, fallbackUser);
      navigate("/orders");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isBusy = submitting || googleLoading;

  return (
    <div className={styles.page}>
      <section className={styles.visual} aria-label="LANADA">
        <div className={styles.visualLogo}>
          <img src="/logo512.png" alt="LANADA" />
        </div>

        <div
          className={styles.visualTicker}
          aria-label="Collection highlights"
        >
          <div className={styles.tickerTrack}>
            <span>
              NEW ARRIVALS — MEMBERS ACCESS — EVERYDAY STYLE —
            </span>
            <span aria-hidden="true">
              NEW ARRIVALS — MEMBERS ACCESS — EVERYDAY STYLE —
            </span>
          </div>
        </div>
      </section>

      <main className={styles.authPanel}>
        <header className={styles.topbar}>
          <Link to="/" className={styles.logo} aria-label="LANADA home">
            <img src="/logo512.png" alt="LANADA" />
          </Link>

          <Link to="/" className={styles.backLink}>
            <Icon name="back" size={16} />
            <span>Back to shop</span>
          </Link>
        </header>

        <div className={styles.authContent}>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>
              {isSignup ? "NEW MEMBER" : "MEMBER SIGN IN"}
            </p>

            <h1 className={styles.title}>
              {isSignup ? "Create your account" : "Welcome back."}
            </h1>

            <p className={styles.subtitle}>
              {isSignup
                ? "Create an account for a smoother checkout and easier order tracking."
                : "Sign in to continue to your account and view your orders."}
            </p>
          </div>

          <button
            type="button"
            className={styles.googleButton}
            onClick={handleGoogleClick}
            disabled={isBusy}
          >
            <GoogleMark />
            <span>
              {googleLoading ? "Connecting..." : "Continue with Google"}
            </span>
          </button>

          <div className={styles.divider} aria-hidden="true">
            <span>OR CONTINUE WITH EMAIL</span>
          </div>

          <form
            className={styles.form}
            onSubmit={handleSubmit}
            aria-busy={isBusy}
          >
            {error && (
              <div className={styles.errorBox} role="alert">
                <span className={styles.errorIcon}>
                  <Icon name="alert" size={18} />
                </span>
                <span>{error}</span>
              </div>
            )}

            {isSignup ? (
              <>
                <TextField
                  id="signup-full-name"
                  name="fullName"
                  label="Full name"
                  icon="user"
                  value={signupFullName}
                  onChange={(event) => setSignupFullName(event.target.value)}
                  autoComplete="name"
                  autoCapitalize="words"
                  placeholder="Your full name"
                />

                <TextField
                  id="signup-email"
                  name="email"
                  label="Email address"
                  type="email"
                  icon="mail"
                  value={signupEmail}
                  onChange={(event) => setSignupEmail(event.target.value)}
                  autoComplete="email"
                  autoCapitalize="none"
                  inputMode="email"
                  placeholder="name@example.com"
                />

                <TextField
                  id="signup-phone"
                  name="phone"
                  label="Phone number"
                  type="tel"
                  icon="phone"
                  value={signupPhone}
                  onChange={(event) => setSignupPhone(event.target.value)}
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="+212"
                />

                <PasswordField
                  id="signup-password"
                  name="password"
                  label="Password"
                  value={signupPassword}
                  onChange={(event) => setSignupPassword(event.target.value)}
                  autoComplete="new-password"
                  show={showPassword}
                  onToggle={() => setShowPassword((current) => !current)}
                />

                <PasswordField
                  id="confirm-password"
                  name="confirmPassword"
                  label="Confirm password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  show={showConfirmPassword}
                  onToggle={() =>
                    setShowConfirmPassword((current) => !current)
                  }
                />
              </>
            ) : (
              <>
                <TextField
                  id="login-email"
                  name="email"
                  label="Email address"
                  type="email"
                  icon="mail"
                  value={loginEmail}
                  onChange={(event) => setLoginEmail(event.target.value)}
                  autoComplete="email"
                  autoCapitalize="none"
                  inputMode="email"
                  placeholder="name@example.com"
                />

                <PasswordField
                  id="login-password"
                  name="password"
                  label="Password"
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                  autoComplete="current-password"
                  show={showPassword}
                  onToggle={() => setShowPassword((current) => !current)}
                />
              </>
            )}

            <button
              className={styles.submitButton}
              type="submit"
              disabled={isBusy}
            >
              <span>
                {submitting
                  ? "Please wait..."
                  : isSignup
                    ? "Create account"
                    : "Sign in"}
              </span>

              {submitting ? (
                <span className={styles.spinner} aria-hidden="true" />
              ) : (
                <span className={styles.submitArrow}>
                  <Icon name="arrow" size={19} />
                </span>
              )}
            </button>
          </form>

          <p className={styles.switchText}>
            {isSignup ? "Already have an account?" : "New here?"}{" "}
            <Link to={isSignup ? "/login" : "/signup"}>
              {isSignup ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
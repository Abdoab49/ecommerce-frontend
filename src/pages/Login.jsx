import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import styles from './Login.module.css';

const API = 'https://backend-3lyx.onrender.com/api';

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.7c3.9-3.6 6-8.8 6-14.9z" />
    <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5c-1.8 1.2-4.1 2-6.8 2-5.3 0-9.8-3.6-11.4-8.4H5.7v5.2A20 20 0 0 0 24 44z" />
    <path fill="#FBBC05" d="M12.6 27.7a12 12 0 0 1 0-7.5V15H5.7a20 20 0 0 0 0 18z" />
    <path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.9-5.9A19.7 19.7 0 0 0 24 4 20 20 0 0 0 5.7 15l6.9 5.2C14.2 15.6 18.7 12 24 12z" />
  </svg>
);

const Field = ({ id, label, wide, action, ...inputProps }) => (
  <div className={`${styles.field} ${wide ? styles.wide : ''}`}>
    <label htmlFor={id}>{label}</label>
    <div className={styles.fieldRow}>
      <input id={id} {...inputProps} />
      {action}
    </div>
  </div>
);

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isSignup = location.pathname.replace(/\/+$/, '') === '/signup';

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [signupFullName, setSignupFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setShowPassword(false);
  }, [isSignup]);

  const saveUserSession = (data, destination = '/orders') => {
    if (!data?.userId || !data?.user) {
      setError('Invalid server response.');
      return;
    }

    localStorage.setItem('lanada_user_id', data.userId);
    localStorage.setItem('lanada_user', JSON.stringify(data.user));

    if (Object.prototype.hasOwnProperty.call(data, 'giveaway')) {
      if (data.giveaway) {
        localStorage.setItem(
          'lanada_giveaway_reward',
          JSON.stringify(data.giveaway)
        );
      } else {
        localStorage.removeItem('lanada_giveaway_reward');
      }

      if (!data.giveawaySessionToken) {
        localStorage.removeItem('lanada_giveaway_session_token');
      }
    }

    if (data.giveawaySessionToken) {
      localStorage.setItem(
        'lanada_giveaway_session_token',
        data.giveawaySessionToken
      );
    }

    window.dispatchEvent(new Event('userChanged'));
    window.dispatchEvent(new Event('lanada-giveaway-updated'));
    window.dispatchEvent(new Event('giveawayRewardUpdated'));

    navigate(destination);
  };

  const authenticate = async (path, body, fallbackMessage, destination) => {
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API}/auth/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || fallbackMessage);
        return;
      }

      saveUserSession(data, destination);
    } catch (err) {
      console.error(`Auth error (${path}):`, err);
      setError('Connection problem. Please try again.');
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
      setError('Google authentication token was not received.');
      return;
    }

    authenticate('google', { credential }, 'Google login failed.', '/');
  };

  const googleLogin = useGoogleLogin({
    flow: 'implicit',
    prompt: 'select_account',
    onSuccess: handleGoogleSuccess,
    onError: () => setError('Google login failed. Please try again.'),
    onNonOAuthError: () =>
      setError('Google sign-in window was closed or blocked.')
  });

  const handleLogin = (e) => {
    e.preventDefault();

    authenticate(
      'login',
      { email: loginEmail.trim(), password: loginPassword },
      'Incorrect email or password.',
      '/orders'
    );
  };

  const handleSignup = (e) => {
    e.preventDefault();

    if (signupFullName.trim().length < 3) {
      setError('Full name must contain at least 3 characters.');
      return;
    }

    if (signupPassword.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (signupPassword !== signupConfirm) {
      setError('Passwords do not match.');
      return;
    }

    authenticate(
      'signup',
      {
        email: signupEmail.trim(),
        password: signupPassword,
        fullName: signupFullName.trim(),
        phone: signupPhone.trim()
      },
      'Could not create your account.',
      '/orders'
    );
  };

  const passwordType = showPassword ? 'text' : 'password';

  const passwordToggle = (
    <button
      type="button"
      className={styles.toggle}
      onClick={() => setShowPassword((current) => !current)}
      aria-label={showPassword ? 'Hide password' : 'Show password'}
    >
      {showPassword ? 'Hide' : 'Show'}
    </button>
  );

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.logo} aria-label="LANADA Home">
          <img src="/logo512.png" alt="" />
          <span>LANADA</span>
        </Link>
        <Link to="/" className={styles.back}>Back to shop</Link>
      </header>

      <div className={styles.stage}>
        <section className={styles.intro}>
          <h1>
            {isSignup ? <>Make it<br />yours.</> : <>Good to<br />see you.</>}
          </h1>
          <p>
            {isSignup
              ? 'Create your LANADA account and keep every order in one place.'
              : 'Sign in to follow your orders and pick up where you left off.'}
          </p>
        </section>

        <div className={styles.hanger} key={isSignup ? 'signup' : 'login'}>
          <span className={styles.string} aria-hidden="true" />

          <section className={styles.tag}>
            <span className={styles.eyelet} aria-hidden="true" />

            <nav className={styles.switcher} aria-label="Account access">
              <Link
                to="/login"
                className={!isSignup ? styles.active : ''}
                aria-current={!isSignup ? 'page' : undefined}
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className={isSignup ? styles.active : ''}
                aria-current={isSignup ? 'page' : undefined}
              >
                Create account
              </Link>
            </nav>

            <form onSubmit={isSignup ? handleSignup : handleLogin}>
              <div className={styles.fields}>
                {isSignup ? (
                  <>
                    <Field
                      wide
                      id="signup-name"
                      label="Full name"
                      name="fullName"
                      type="text"
                      placeholder="Your full name"
                      autoComplete="name"
                      value={signupFullName}
                      onChange={(e) => setSignupFullName(e.target.value)}
                      required
                    />
                    <Field
                      wide
                      id="signup-email"
                      label="Email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      required
                    />
                    <Field
                      wide
                      id="signup-phone"
                      label="Phone (optional)"
                      name="phone"
                      type="tel"
                      placeholder="+212 6XX XXX XXX"
                      autoComplete="tel"
                      value={signupPhone}
                      onChange={(e) => setSignupPhone(e.target.value)}
                    />
                    <Field
                      id="signup-password"
                      label="Password"
                      name="password"
                      type={passwordType}
                      placeholder="6+ characters"
                      autoComplete="new-password"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      required
                    />
                    <Field
                      id="signup-confirm"
                      label="Confirm"
                      name="confirmPassword"
                      type={passwordType}
                      placeholder="Repeat it"
                      autoComplete="new-password"
                      value={signupConfirm}
                      onChange={(e) => setSignupConfirm(e.target.value)}
                      required
                      action={passwordToggle}
                    />
                  </>
                ) : (
                  <>
                    <Field
                      wide
                      id="login-email"
                      label="Email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="username"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                    />
                    <Field
                      wide
                      id="login-password"
                      label="Password"
                      name="password"
                      type={passwordType}
                      placeholder="Your password"
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                      action={passwordToggle}
                    />
                  </>
                )}
              </div>

              {!isSignup && (
                <Link to="/forgot-password" className={styles.forgot}>
                  Forgot password?
                </Link>
              )}

              {error && (
                <p className={styles.error} role="alert">{error}</p>
              )}

              <button
                type="submit"
                className={styles.submit}
                disabled={loading}
              >
                {loading
                  ? 'One moment...'
                  : isSignup
                    ? 'Create account'
                    : 'Sign in'}
              </button>
            </form>

            {!isSignup && (
              <button
                type="button"
                className={styles.google}
                disabled={loading}
                onClick={() => {
                  setError('');
                  googleLogin();
                }}
              >
                <GoogleIcon />
                Continue with Google
              </button>
            )}

            <footer className={styles.tagFooter}>
              <span className={styles.barcode} aria-hidden="true" />
              <p>
                By continuing, you agree to our{' '}
                <Link to="/terms">Terms</Link> and{' '}
                <Link to="/privacy">Privacy Policy</Link>.
              </p>
            </footer>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Login;
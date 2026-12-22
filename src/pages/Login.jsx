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
      if (data.giveaway) localStorage.setItem('lanada_giveaway_reward', JSON.stringify(data.giveaway));
      else localStorage.removeItem('lanada_giveaway_reward');
      if (!data.giveawaySessionToken) localStorage.removeItem('lanada_giveaway_session_token');
    }
    if (data.giveawaySessionToken) localStorage.setItem('lanada_giveaway_session_token', data.giveawaySessionToken);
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
    const credential = tokenResponse?.credential || tokenResponse?.id_token || tokenResponse?.access_token;
    if (!credential) { setError('Google authentication token was not received.'); return; }
    authenticate('google', { credential }, 'Google login failed.', '/');
  };

  const googleLogin = useGoogleLogin({
    flow: 'implicit',
    prompt: 'select_account',
    onSuccess: handleGoogleSuccess,
    onError: () => setError('Google login failed. Please try again.'),
    onNonOAuthError: () => setError('Google sign-in window was closed or blocked.')
  });

  const handleLogin = (e) => {
    e.preventDefault();
    authenticate('login', { email: loginEmail.trim(), password: loginPassword }, 'Incorrect email or password.', '/orders');
  };

  const handleSignup = (e) => {
    e.preventDefault();
    if (signupFullName.trim().length < 3) return setError('Full name must contain at least 3 characters.');
    if (signupPassword.length < 6) return setError('Password must contain at least 6 characters.');
    if (signupPassword !== signupConfirm) return setError('Passwords do not match.');
    authenticate('signup', { email: signupEmail.trim(), password: signupPassword, fullName: signupFullName.trim(), phone: signupPhone.trim() }, 'Could not create your account.', '/orders');
  };

  const passwordType = showPassword ? 'text' : 'password';

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.topbar}>
          <Link to="/" className={styles.logo}>
            <img src="/logo512.png" alt="LANADA" />
            <span>LANADA</span>
          </Link>
          <Link to="/" className={styles.back}>← Back to shop</Link>
        </header>

        <div className={styles.layout}>
          {/* LEFT VISUAL */}
          <section className={styles.visual}>
            <img className={styles.visualImg} src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80" alt="" />
            <div className={styles.visualShade} />
            <div className={styles.visualContent}>
              <div className={styles.visualEyebrow}>EST. 2025 — CASABLANCA</div>
              <h1>Wear the<br /><em>moment.</em></h1>
              <p>Join 50,000+ members. New drops every Friday, private rewards and free delivery over 500 DH.</p>
              <div className={styles.visualStats}>
                <div><strong>50K+</strong><span>Members</span></div>
                <div><strong>4.9★</strong><span>Trustpilot</span></div>
                <div><strong>-20%</strong><span>First order</span></div>
              </div>
            </div>
            <div className={styles.visualTicker}><div><span>LANADA • NEW SEASON • PRIVATE CLUB • FREE DELIVERY • LANADA • NEW SEASON • PRIVATE CLUB • FREE DELIVERY •&nbsp;</span><span>LANADA • NEW SEASON • PRIVATE CLUB • FREE DELIVERY • LANADA • NEW SEASON • PRIVATE CLUB • FREE DELIVERY •&nbsp;</span></div></div>
          </section>

          {/* RIGHT FORM */}
          <section className={styles.panel}>
            <div className={styles.card}>
              <div className={styles.cardHead}>
                <p className={styles.kicker}>{isSignup ? 'JOIN THE CLUB' : 'WELCOME BACK'}</p>
                <h2>{isSignup ? 'Create your account.' : 'Sign in.'}</h2>
                <p className={styles.sub}>{isSignup ? 'Get -20% on your first order and early access.' : 'Access your orders and rewards.'}</p>
              </div>

              <nav className={styles.tabs}>
                <Link to="/login" className={!isSignup ? styles.active : ''}>Sign in</Link>
                <Link to="/signup" className={isSignup ? styles.active : ''}>Create account</Link>
              </nav>

              {!isSignup && (
                <>
                  <button type="button" className={styles.google} disabled={loading} onClick={() => { setError(''); googleLogin(); }}>
                    <GoogleIcon /> Continue with Google
                  </button>
                  <div className={styles.divider}><span>OR WITH EMAIL</span></div>
                </>
              )}

              <form onSubmit={isSignup ? handleSignup : handleLogin} className={styles.form}>
                {isSignup ? (
                  <>
                    <label className={styles.label}>Full name<input value={signupFullName} onChange={e=>setSignupFullName(e.target.value)} placeholder="Your full name" required /></label>
                    <div className={styles.grid2}>
                      <label className={styles.label}>Email<input type="email" value={signupEmail} onChange={e=>setSignupEmail(e.target.value)} placeholder="you@example.com" required /></label>
                      <label className={styles.label}>Phone <span>Optional</span><input type="tel" value={signupPhone} onChange={e=>setSignupPhone(e.target.value)} placeholder="+212 6XX XXX XXX" /></label>
                    </div>
                    <div className={styles.grid2}>
                      <label className={styles.label}>Password<input type={passwordType} value={signupPassword} onChange={e=>setSignupPassword(e.target.value)} placeholder="Min. 6" required /></label>
                      <label className={styles.label}>Confirm<input type={passwordType} value={signupConfirm} onChange={e=>setSignupConfirm(e.target.value)} placeholder="Repeat it" required /></label>
                    </div>
                  </>
                ) : (
                  <>
                    <label className={styles.label}>Email<input type="email" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} placeholder="you@example.com" required autoComplete="username" /></label>
                    <label className={styles.label}>
                      <span className={styles.labelRow}>Password <Link to="/forgot-password">Forgot?</Link></span>
                      <span className={styles.passWrap}>
                        <input type={passwordType} value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} placeholder="Your password" required autoComplete="current-password" />
                        <button type="button" onClick={()=>setShowPassword(s=>!s)}>{showPassword?'Hide':'Show'}</button>
                      </span>
                    </label>
                  </>
                )}

                {isSignup && (
                  <span className={styles.passWrap} style={{marginTop: 2}}>
                    <input type="hidden" />
                    <button type="button" onClick={()=>setShowPassword(s=>!s)} className={styles.showToggle}>{showPassword ? 'Hide passwords' : 'Show passwords'}</button>
                  </span>
                )}

                {error && <p className={styles.error}>⚠ {error}</p>}

                <button type="submit" className={styles.submit} disabled={loading}>
                  {loading ? 'Please wait...' : isSignup ? 'Create account' : 'Sign in'} <span>→</span>
                </button>
              </form>

              <p className={styles.switch}>
                {isSignup ? 'Already have an account?' : "Don't have an account?"} <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Sign in' : 'Create account'}</Link>
              </p>
              <p className={styles.legal}>By continuing you agree to our <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>.</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Login;
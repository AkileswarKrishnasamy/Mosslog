import { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import BrandLogo from './BrandLogo';

export default function AuthView({ onEnterLocalMode }) {
  const [authMode, setAuthMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  async function handleEmailSubmit(e) {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase) return;

    setError('');
    setInfo('');
    setLoading(true);

    try {
      if (authMode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpError) throw signUpError;
        if (data?.user && !data.session) {
          setInfo('Check your inbox for a confirmation link, then sign in.');
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
      }
    } catch (err) {
      setError(err.message || 'Unable to authenticate. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    if (!isSupabaseConfigured || !supabase) return;
    setError('');
    setLoading(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="brand" style={{ marginBottom: 10 }}>
            <BrandLogo size={26} />
            <span className="brand-name">Mosslog</span>
          </div>
          <h1 className="auth-title">
            {authMode === 'signin' ? 'Quiet daily reflection' : 'Create your space'}
          </h1>
          <p className="auth-subtitle">
            One small thought a day, categorized and mapped over time.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="alert alert-info">
            <strong>Local Preview Ready:</strong> Supabase keys are not set in <code>.env</code> yet.
            You can try the full app locally right now or connect Supabase for Email &amp; Google login.
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}
        {info && <div className="alert alert-info">{info}</div>}

        {isSupabaseConfigured ? (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              <GoogleIcon />
              Continue with Google
            </button>

            <div className="divider">or with email</div>

            <form className="auth-form" onSubmit={handleEmailSubmit}>
              <div className="form-field">
                <label htmlFor="auth-email">Email</label>
                <input
                  id="auth-email"
                  type="email"
                  className="text-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="auth-password">Password</label>
                <input
                  id="auth-password"
                  type="password"
                  className="text-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  minLength={6}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading
                  ? 'Please wait...'
                  : authMode === 'signin'
                    ? 'Sign in with Email'
                    : 'Create Account'}
              </button>
            </form>

            <div className="auth-toggle">
              {authMode === 'signin' ? (
                <>
                  New here?{' '}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      setAuthMode('signup');
                      setError('');
                      setInfo('');
                    }}
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      setAuthMode('signin');
                      setError('');
                      setInfo('');
                    }}
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button type="button" className="btn btn-primary" onClick={onEnterLocalMode}>
              Enter Local Preview
            </button>
            <button type="button" className="btn btn-secondary" disabled>
              <GoogleIcon />
              Continue with Google (connect Supabase first)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.58-5.15 3.58-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
      />
    </svg>
  );
}

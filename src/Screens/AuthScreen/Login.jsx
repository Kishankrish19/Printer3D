import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import './auth.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // Listen for the user returning from Google OAuth or already being logged in
  useEffect(() => {
    // 1. Check if they already have a session in local storage
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate('/home');
    });

    // 2. Listen for the exact moment they sign in
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        navigate('/home');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleEmailLogin = async (e) => { 
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setMessage('Invalid email or password.');
      setLoading(false);
    } 
    // We don't need the navigate('/home') here anymore because the onAuthStateChange listener catches it!
  };

const handleGoogleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({ 
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/home',
        // This is the magic line that forces the account selection screen
        queryParams: {
          prompt: 'select_account',
        }
      }
    });
    if (error) {
      setMessage(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-left">
        <div className="glass-panel">
          <h2>Welcome Back</h2>
          <p className="subtitle">Sign in to access your curated collection.</p>
          
          <form onSubmit={handleEmailLogin} className="auth-form">
            <div className="input-group">
              <label>Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hello@3dhaven.com" 
                required 
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                required 
              />
            </div>
            <button type="submit" className="glass-btn primary-btn" disabled={loading}>
              <span className="btn-text">{loading ? 'Authenticating...' : 'Log In'}</span>
            </button>
          </form>

          <div className="auth-divider"><span>OR</span></div>

          <button type="button" className="glass-btn google-btn" onClick={handleGoogleLogin} disabled={loading}>
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="google-icon" />
            <span className="btn-text">Sign in with Google</span>
          </button>

          {message && <p className="auth-message">{message}</p>}
          
          <p className="auth-footer">
            Don't have an account? <NavLink to="/signup" className="nav-link">Create account</NavLink>
          </p>
        </div>
      </div>

      <div className="auth-right">
        <div className="showcase-content">
        <h1>Crafted to Be Noticed.</h1>
        <p>Discover unique pieces designed to elevate your space.</p>
        </div>
        <div className="build-plate-wrapper">
          <div className="build-plate-grid"></div>
        </div>
      </div>
    </div>
  );
};

export default Login;
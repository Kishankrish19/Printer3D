import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import './auth.css';

const Signup = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleEmailSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { first_name: firstName, last_name: lastName, phone: phone } }
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage('Signup successful! Please check your email to verify.');
      setTimeout(() => navigate('/login'), 3000);
    }
    setLoading(false);
  };

const handleGoogleSignup = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({ 
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/home',
        // Forces the account selection screen for signups too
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
          <h2>Join the Collection</h2>
          <p className="subtitle">Start your collection of premium 3D-printed essentials.</p>
          
          <form onSubmit={handleEmailSignup} className="auth-form">
            <div className="input-row">
              <div className="input-group">
                <label>First Name</label>
                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="John" required />
              </div>
              <div className="input-group">
                <label>Last Name</label>
                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Doe" required />
              </div>
            </div>

            <div className="input-group">
              <label>Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" required />
            </div>

            <div className="input-group">
              <label>Phone Number <span className="optional">(Optional)</span></label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555) 000-0000" />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a strong password" required />
            </div>

            <button type="submit" className="glass-btn primary-btn" disabled={loading}>
              <span className="btn-text">{loading ? 'Creating Account...' : 'Sign Up'}</span>
            </button>
          </form>

          <div className="auth-divider"><span>OR</span></div>

          <button type="button" className="glass-btn google-btn" onClick={handleGoogleSignup} disabled={loading}>
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="google-icon" />
            <span className="btn-text">Sign up with Google</span>
          </button>

          {message && <p className="auth-message">{message}</p>}
          
          <p className="auth-footer">
            Already have an account? <NavLink to="/login" className="nav-link">Log in</NavLink>
          </p>
        </div>
      </div>

      <div className="auth-right">
        <div className="showcase-content">
          <h1>Bring Your Ideas to Life.</h1>
          <p>High-precision 3D printing for creators, engineers, and visionaries.</p>
        </div>
        <div className="build-plate-wrapper">
          <div className="build-plate-grid"></div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
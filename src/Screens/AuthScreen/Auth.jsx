// import React, { useState } from 'react';
// import { supabase } from '../../supabaseClient';
// import './auth.css';

// const Auth = () => {
//   const [isSignUpMode, setIsSignUpMode] = useState(false);

//   // Form States
//   const [firstName, setFirstName] = useState('');
//   const [lastName, setLastName] = useState('');
//   const [email, setEmail] = useState('');
//   const [phone, setPhone] = useState('');
//   const [password, setPassword] = useState('');
  
//   const [loading, setLoading] = useState(false);
//   const [message, setMessage] = useState('');

//   const toggleMode = () => {
//     setIsSignUpMode(!isSignUpMode);
//     setMessage('');
//   };

//   const handleAuth = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setMessage('');

//     if (isSignUpMode) {
//       const { error } = await supabase.auth.signUp({
//         email, password,
//         options: { data: { first_name: firstName, last_name: lastName, phone: phone } }
//       });
//       if (error) setMessage(error.message);
//       else setMessage('Welcome to the collection. Please verify your email.');
//     } else {
//       const { error } = await supabase.auth.signInWithPassword({ email, password });
//       if (error) setMessage('Incorrect credentials. Please try again.');
//       else {
//         setMessage('Welcome back.');
//         // TODO: Redirect to store/dashboard
//       }
//     }
//     setLoading(false);
//   };

//   const handleGoogleAuth = async () => {
//     setLoading(true);
//     const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
//     if (error) setMessage(error.message);
//     setLoading(false);
//   };

//   return (
//     <div className={`premium-auth-wrapper ${isSignUpMode ? 'is-signup' : 'is-login'}`}>
      
//       {/* BACKGROUND SHOWCASE LAYER */}
//       <div className="showcase-layer">
//         {/* Left Side Showcase (Visible during Login) */}
//         <div className="showcase-panel left-panel">
//           <h1>Curated<br/>Masterpieces.</h1>
//           <p>Elevate your space with premium, meticulously finished models ready for display.</p>
//         </div>
        
//         {/* Right Side Showcase (Visible during Signup) */}
//         <div className="showcase-panel right-panel">
//           <h1>Join the<br/>Collection.</h1>
//           <p>Create an account to track your orders, save favorites, and access exclusive drops.</p>
//         </div>
//       </div>

//       {/* FLOATING FORM LAYER (This is the card that lifts and glides) */}
//       <div className="floating-form-card">
        
//         {/* LOGIN FORM */}
//         <div className="form-content login-content">
//           <h2>Log In</h2>
//           <p className="subtitle">Access your curated collection.</p>
          
//           <form onSubmit={handleAuth} className="auth-form">
//             <div className="input-group">
//               <label>Email</label>
//               <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
//             </div>
//             <div className="input-group">
//               <label>Password</label>
//               <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
//             </div>
//             <button type="submit" className="primary-btn" disabled={loading}>
//               {loading ? 'Authenticating...' : 'Log In'}
//             </button>
//           </form>

//           <div className="auth-divider"><span>or</span></div>
          
//           <button type="button" className="google-btn" onClick={handleGoogleAuth} disabled={loading}>
//             <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="google-icon" />
//             Continue with Google
//           </button>

//           {message && !isSignUpMode && <p className="status-message">{message}</p>}
          
//           <p className="switch-prompt">
//             New to the studio? <span onClick={toggleMode}>Create an account</span>
//           </p>
//         </div>

//         {/* SIGNUP FORM */}
//         <div className="form-content signup-content">
//           <h2>Register</h2>
//           <p className="subtitle">Begin your premium experience.</p>
          
//           <form onSubmit={handleAuth} className="auth-form">
//             <div className="input-row">
//               <div className="input-group">
//                 <label>First Name</label>
//                 <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required={isSignUpMode} />
//               </div>
//               <div className="input-group">
//                 <label>Last Name</label>
//                 <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required={isSignUpMode} />
//               </div>
//             </div>
//             <div className="input-group">
//               <label>Email</label>
//               <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required={isSignUpMode} />
//             </div>
//             <div className="input-group">
//               <label>Password</label>
//               <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required={isSignUpMode} />
//             </div>
//             <button type="submit" className="primary-btn" disabled={loading}>
//               {loading ? 'Creating...' : 'Create Account'}
//             </button>
//           </form>

//           <div className="auth-divider"><span>or</span></div>
          
//           <button type="button" className="google-btn" onClick={handleGoogleAuth} disabled={loading}>
//             <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="google-icon" />
//             Continue with Google
//           </button>

//           {message && isSignUpMode && <p className="status-message">{message}</p>}
          
//           <p className="switch-prompt">
//             Already a member? <span onClick={toggleMode}>Log in</span>
//           </p>
//         </div>
        
//       </div>
//     </div>
//   );
// };

// export default Auth;
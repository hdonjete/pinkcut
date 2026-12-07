import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scissors, Mail, Lock, ArrowRight, Github } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { signIn, signInWithProvider, requestPasswordReset, isSupabaseConfigured } from '../lib/auth';
import DemoModeNotice from '../components/auth/DemoModeNotice';

const Login = () => {
  const navigate = useNavigate();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsLoggingIn(true);
    try {
      await signIn({ email, password });
      navigate('/editor');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!email) {
      setError('Please enter your email address first.');
      return;
    }

    setIsResetting(true);
    try {
      await requestPasswordReset(email);
      setMessage('If an account exists for this email, a password reset link is on its way. Check your inbox.');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsResetting(false);
    }
  };

  const handleSocial = async (provider) => {
    setError('');
    try {
      await signInWithProvider(provider);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Ornaments */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#ff4fa3] rounded-full blur-[150px] opacity-20 pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#7b61ff] rounded-full blur-[150px] opacity-10 pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="glass-panel border border-white/10 rounded-3xl p-8 md:p-10 shadow-2xl bg-[#141418]/80 backdrop-blur-xl">
          
          <div className="text-center mb-10">
            <Link to="/" className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#ff4fa3] text-white shadow-[0_0_20px_rgba(255,79,163,0.5)] mb-6 mx-auto group border border-[#ff4fa3]/30 hover:scale-105 transition-transform">
              <Scissors size={24} className="transform -rotate-45" />
            </Link>
            <h1 className="text-3xl font-extrabold text-white mb-2">Welcome Back</h1>
            <p className="text-gray-400">Log in to continue editing your images.</p>
          </div>

          <DemoModeNotice />

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[#ff4fa3] transition-colors">
                  <Mail size={18} />
                </div>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-11 peer placeholder-transparent"
                  id="email"
                  placeholder="Email"
                />
                <label 
                  htmlFor="email"
                  className="absolute left-11 -top-2.5 bg-[#141418] px-2 text-xs font-semibold text-[#ff4fa3] transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-[#ff4fa3] pointer-events-none"
                >
                  Email Address
                </label>
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[#ff4fa3] transition-colors">
                  <Lock size={18} />
                </div>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-11 peer placeholder-transparent"
                  id="password"
                  placeholder="Password"
                />
                <label 
                  htmlFor="password"
                  className="absolute left-11 -top-2.5 bg-[#141418] px-2 text-xs font-semibold text-[#ff4fa3] transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-[#ff4fa3] pointer-events-none"
                >
                  Password
                </label>
                <div className="absolute right-2 top-3">
                  <button 
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={isResetting}
                    className="text-[10px] font-bold uppercase tracking-wider text-[#ff4fa3]/60 hover:text-[#ff4fa3] transition-colors disabled:opacity-50 px-2 py-1 rounded-md hover:bg-[#ff4fa3]/5"
                  >
                    {isResetting ? '...' : 'Forgot?'}
                  </button>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-xs text-red-500 font-medium ml-1 bg-red-500/10 p-2 rounded-lg border border-red-500/20"
                >
                  {error}
                </motion.p>
              )}
              {message && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-xs text-green-400 font-medium ml-1 bg-green-500/10 p-2 rounded-lg border border-green-500/20"
                >
                  {message}
                </motion.p>
              )}
            </AnimatePresence>

            <button 
              type="submit" 
              disabled={isLoggingIn}
              className="w-full btn-primary py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 mt-4 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isLoggingIn ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Log In <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>

          <div className="mt-8 flex items-center gap-4">
            <div className="h-px bg-white/10 flex-1"></div>
            <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">or sign in with</span>
            <div className="h-px bg-white/10 flex-1"></div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <button 
              type="button"
              onClick={() => handleSocial('google')}
              disabled={!isSupabaseConfigured}
              title={isSupabaseConfigured ? 'Continue with Google' : 'Available once Supabase is configured'}
              className="flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-xl transition-all text-sm font-medium hover:bg-white/10 disabled:opacity-60 disabled:grayscale disabled:cursor-not-allowed disabled:hover:bg-white/5"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"/>
              </svg>
              Google
            </button>
            <button 
              type="button"
              onClick={() => handleSocial('github')}
              disabled={!isSupabaseConfigured}
              title={isSupabaseConfigured ? 'Continue with GitHub' : 'Available once Supabase is configured'}
              className="flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-xl transition-all text-sm font-medium text-white hover:bg-white/10 disabled:opacity-60 disabled:grayscale disabled:cursor-not-allowed disabled:hover:bg-white/5"
            >
              <Github size={18} />
              GitHub
            </button>
          </div>

          <p className="mt-8 text-center text-sm text-gray-400">
            Don't have an account? <Link to="/signup" className="text-white font-bold hover:text-[#ff4fa3] transition-colors">Sign Up for free</Link>
          </p>

          <a 
            href="https://www.techboxplus.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="mt-10 pt-6 border-t border-white/5 flex items-center justify-center gap-2 opacity-30 hover:opacity-100 transition-opacity duration-500 group"
          >
            <span className="text-[10px] uppercase tracking-widest text-gray-500">Produced by</span>
            <span className="text-white text-sm font-black tracking-tighter group-hover:text-[#ff4fa3] transition-colors">TechBox<span className="text-[#ff4fa3] group-hover:text-white">+</span></span>
          </a>
        </div>
      </motion.div>

    </div>
  );
};

export default Login;

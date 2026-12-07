import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scissors, Mail, Lock, User, ArrowRight, Github, MailCheck } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { signUp, signInWithProvider, isSupabaseConfigured } from '../lib/auth';
import DemoModeNotice from '../components/auth/DemoModeNotice';

const Signup = () => {
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [subscribeToUpdates, setSubscribeToUpdates] = useState(false);
  const [confirmationSentTo, setConfirmationSentTo] = useState('');

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (!agreedToTerms) {
      setError('You must agree to the Terms and Privacy Policy.');
      return;
    }

    setIsCreating(true);
    try {
      const result = await signUp({ name, email, password, subscribe: subscribeToUpdates });
      if (result.needsConfirmation) {
        setConfirmationSentTo(email);
      } else {
        navigate('/editor');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleSocial = async (provider) => {
    setError('');
    if (!agreedToTerms) {
      setError('You must agree to the Terms and Privacy Policy.');
      return;
    }
    try {
      await signInWithProvider(provider);
    } catch (err) {
      setError(err.message);
    }
  };

  if (confirmationSentTo) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6">
        <div className="w-full max-w-md glass-panel border border-white/10 rounded-3xl p-10 text-center bg-[#141418]/80">
          <div className="w-14 h-14 mx-auto mb-6 rounded-2xl bg-[#ff4fa3]/15 border border-[#ff4fa3]/30 flex items-center justify-center text-[#ff4fa3]">
            <MailCheck size={28} />
          </div>
          <h1 className="text-2xl font-extrabold mb-3">Check your email</h1>
          <p className="text-gray-400 mb-8">
            We sent a confirmation link to <span className="text-white font-semibold">{confirmationSentTo}</span>. Open it to activate your account.
          </p>
          <Link to="/login" className="btn-primary inline-flex px-6 py-3 rounded-full font-bold">Go to Log In</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Ornaments */}
      <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-[#ff4fa3] rounded-full blur-[150px] opacity-20 pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-[#7b61ff] rounded-full blur-[150px] opacity-10 pointer-events-none"></div>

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
            <h1 className="text-3xl font-extrabold text-white mb-2">Create Account</h1>
            <p className="text-gray-400">Join PinkCut AI and start editing.</p>
          </div>

          <DemoModeNotice />

          <form onSubmit={handleSignup} className="space-y-5">
            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[#ff4fa3] transition-colors">
                  <User size={18} />
                </div>
                <input 
                  type="text" 
                  id="fullname"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field pl-11 peer placeholder-transparent"
                  placeholder="Full Name"
                />
                <label 
                  htmlFor="fullname"
                  className="absolute left-11 -top-2.5 bg-[#141418] px-2 text-xs font-semibold text-[#ff4fa3] transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-[#ff4fa3] pointer-events-none"
                >
                  Full Name
                </label>
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[#ff4fa3] transition-colors">
                  <Mail size={18} />
                </div>
                <input 
                  type="email" 
                  id="signup-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-11 peer placeholder-transparent"
                  placeholder="Email"
                />
                <label 
                  htmlFor="signup-email"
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
                  id="signup-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-11 peer placeholder-transparent"
                  placeholder="Password"
                />
                <label 
                  htmlFor="signup-password"
                  className="absolute left-11 -top-2.5 bg-[#141418] px-2 text-xs font-semibold text-[#ff4fa3] transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-[#ff4fa3] pointer-events-none"
                >
                  Password
                </label>
              </div>

              {/* Compliance Checkboxes */}
              <div className="space-y-3 mt-6 pt-2">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="relative flex items-center mt-1">
                    <input 
                      type="checkbox" 
                      className="peer h-5 w-5 appearance-none rounded border-2 border-white/10 bg-white/5 transition-all checked:bg-[#ff4fa3] checked:border-[#ff4fa3] hover:border-white/20"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                    />
                    <svg className="absolute left-1 top-1 h-3 w-3 text-white opacity-0 transition-opacity peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-400 leading-tight group-hover:text-gray-300 transition-colors">
                    I agree to the <Link to="/terms" className="text-[#3b82f6] hover:underline">Terms of Service</Link>, <Link to="/terms" className="text-[#3b82f6] hover:underline">General Terms and Conditions</Link> and <Link to="/privacy" className="text-[#3b82f6] hover:underline">Privacy Policy</Link>.
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="relative flex items-center mt-1">
                    <input 
                      type="checkbox" 
                      className="peer h-5 w-5 appearance-none rounded border-2 border-white/10 bg-white/5 transition-all checked:bg-[#ff4fa3] checked:border-[#ff4fa3] hover:border-white/20"
                      checked={subscribeToUpdates}
                      onChange={(e) => setSubscribeToUpdates(e.target.checked)}
                    />
                    <svg className="absolute left-1 top-1 h-3 w-3 text-white opacity-0 transition-opacity peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-400 leading-tight group-hover:text-gray-300 transition-colors">
                    Send me updates about PinkCut AI products and services. You can unsubscribe at any time.
                  </span>
                </label>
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
            </AnimatePresence>

            <button 
              type="submit" 
              disabled={isCreating}
              className="w-full btn-primary py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 mt-4 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isCreating ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign Up Free <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>

          <div className="mt-8 flex items-center gap-4">
            <div className="h-px bg-white/10 flex-1"></div>
            <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">or sign up with</span>
            <div className="h-px bg-white/10 flex-1"></div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <button 
              type="button"
              onClick={() => handleSocial('google')}
              disabled={!isSupabaseConfigured}
              title={isSupabaseConfigured ? 'Sign up with Google' : 'Available once Supabase is configured'}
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
              title={isSupabaseConfigured ? 'Sign up with GitHub' : 'Available once Supabase is configured'}
              className="flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-xl transition-all text-sm font-medium text-white hover:bg-white/10 disabled:opacity-60 disabled:grayscale disabled:cursor-not-allowed disabled:hover:bg-white/5"
            >
              <Github size={18} />
              GitHub
            </button>
          </div>

          <p className="mt-8 text-center text-sm text-gray-400">
            Already have an account? <Link to="/login" className="text-white font-bold hover:text-[#ff4fa3] transition-colors">Log In at PinkCut</Link>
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

export default Signup;

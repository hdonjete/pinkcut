import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, KeyRound } from 'lucide-react';
import { supabase, isSupabaseConfigured, updatePassword } from '../lib/auth';

// Landing page for the link in Supabase's password-reset email.
const ResetPassword = () => {
  const navigate = useNavigate();
  // 'checking' -> 'ready' (valid reset link) | 'invalid'
  const [status, setStatus] = useState(isSupabaseConfigured ? 'checking' : 'invalid');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    // supabase-js reads the recovery token from the URL and starts a session
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) setStatus('ready');
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setStatus(session ? 'ready' : 'invalid');
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirm) return setError('The two passwords do not match.');
    setSaving(true);
    try {
      await updatePassword(password);
      navigate('/editor');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6">
      <div className="w-full max-w-md glass-panel border border-white/10 rounded-3xl p-8 md:p-10 bg-[#141418]/80">
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto mb-6 rounded-xl bg-[#ff4fa3] text-white flex items-center justify-center">
            <KeyRound size={24} />
          </div>
          <h1 className="text-3xl font-extrabold mb-2">Set a new password</h1>
        </div>

        {status === 'checking' && (
          <div className="w-10 h-10 mx-auto border-4 border-white/10 border-t-[#ff4fa3] rounded-full animate-spin" />
        )}

        {status === 'invalid' && (
          <div className="text-center">
            <p className="text-gray-400 mb-8">
              {isSupabaseConfigured
                ? 'This reset link is invalid or has expired. Request a new one from the login page.'
                : 'Password reset is not available in demo mode.'}
            </p>
            <Link to="/login" className="btn-primary inline-flex px-6 py-3 rounded-full font-bold">Back to Log In</Link>
          </div>
        )}

        {status === 'ready' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { id: 'new-password', label: 'New password', value: password, set: setPassword },
              { id: 'confirm-password', label: 'Confirm new password', value: confirm, set: setConfirm },
            ].map((f) => (
              <label key={f.id} htmlFor={f.id} className="block">
                <span className="text-xs font-semibold text-gray-400 ml-1">{f.label}</span>
                <div className="relative mt-1">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    id={f.id}
                    type="password"
                    autoComplete="new-password"
                    value={f.value}
                    onChange={(e) => f.set(e.target.value)}
                    className="input-field pl-11"
                  />
                </div>
              </label>
            ))}
            {error && (
              <p className="text-xs text-red-500 font-medium bg-red-500/10 p-2 rounded-lg border border-red-500/20">{error}</p>
            )}
            <button
              type="submit"
              disabled={saving}
              className="w-full btn-primary py-3.5 rounded-xl font-bold disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save new password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;

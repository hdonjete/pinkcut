import { Info } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/auth';

// Shown on auth pages when no Supabase project is configured.
const DemoModeNotice = () => {
  if (isSupabaseConfigured) return null;
  return (
    <div className="mb-6 flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/10 px-3 py-2.5 text-xs text-amber-200">
      <Info size={14} className="mt-0.5 shrink-0" />
      <span>
        <strong>Demo mode:</strong> accounts are saved only in this browser. No emails are sent and social login is off.
      </span>
    </div>
  );
};

export default DemoModeNotice;

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, FileText, Scale, ArrowLeft, Scissors } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import useSeo from '../seo/useSeo';
import { pageSeo } from '../seo/site';

const Legal = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useSeo(pageSeo(pathname === '/privacy' ? '/privacy' : '/terms'));
  // React Router stores the history index; 0 means this is the first page visited
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));

  useEffect(() => {
    if (pathname === '/privacy') {
      setTimeout(() => {
        document.getElementById('privacy')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);
  return (
    <div className="min-h-screen pt-24 pb-16 px-6 relative overflow-hidden">
      {/* Background Glows */}
      <div className="fixed top-1/4 right-0 w-[40%] h-[40%] bg-[#ff4fa3] rounded-full blur-[150px] opacity-10 pointer-events-none"></div>
      <div className="fixed bottom-0 left-0 w-[40%] h-[40%] bg-[#7b61ff] rounded-full blur-[150px] opacity-5 pointer-events-none"></div>

      <div className="container mx-auto max-w-4xl relative z-10">
        <button
          onClick={goBack}
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Back
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-8 md:p-12 rounded-3xl border border-white/10 bg-[#141418]/60 backdrop-blur-xl"
        >
          <div className="flex items-center gap-4 mb-10 pb-6 border-b border-white/5">
            <div className="w-14 h-14 rounded-2xl bg-[#ff4fa3] flex items-center justify-center text-white shadow-lg border border-[#ff4fa3]/30">
              <Scissors size={32} className="transform -rotate-45" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Legal Documentation</h1>
              <p className="text-gray-400">Terms of Service & Privacy Policy</p>
            </div>
          </div>

          <div className="space-y-12 text-gray-300 leading-relaxed">
            
            {/* Terms of Service Section */}
            <section id="terms" className="scroll-mt-24">
              <div className="flex items-center gap-3 mb-6">
                <FileText className="text-[#ff4fa3]" size={24} />
                <h2 className="text-2xl font-bold text-white">1. Terms of Service</h2>
              </div>
              <div className="space-y-4">
                <p>Welcome to <strong>PinkCut AI</strong>. By accessing our website and using our services, you agree to be bound by the following terms and conditions.</p>
                <h3 className="text-lg font-semibold text-white mt-6">User License</h3>
                <p>We grant you a personal, non-exclusive, non-transferable license to use PinkCut AI technology for your personal or commercial projects. You remain the sole owner of any images you upload.</p>
                <h3 className="text-lg font-semibold text-white mt-6">Limitation of Liability</h3>
                <p>PinkCut AI is provided "as is". While we strive for 100% accuracy in background removal, we cannot guarantee perfect results for every image type. We are not liable for any damages resulting from the use of our automated tools.</p>
              </div>
            </section>

            {/* Privacy Policy Section */}
            <section id="privacy" className="scroll-mt-24 pt-12 border-t border-white/5">
              <div className="flex items-center gap-3 mb-6">
                <Shield className="text-[#7b61ff]" size={24} />
                <h2 className="text-2xl font-bold text-white">2. Privacy Policy</h2>
              </div>
              <div className="space-y-4">
                <p>Your privacy is our priority. This section outlines how we handle your data.</p>
                <h3 className="text-lg font-semibold text-white mt-6">Data Collection</h3>
                <p>PinkCut AI has no user accounts and does not collect personal information. To remove a background, your photo is sent over a secure (HTTPS) connection to our server. It is processed in memory and deleted as soon as the cutout is returned: it is never saved, logged or shared. Your edits (colors, effects, cutout touch-ups) happen in your browser.</p>
                <h3 className="text-lg font-semibold text-white mt-6">AI Processing</h3>
                <p>If our server is busy or unavailable, an AI model is downloaded to your browser and the background is removed on your device instead. Your photos are used only to remove their background and are never used to train models.</p>
                <h3 className="text-lg font-semibold text-white mt-6">Cookies</h3>
                <p>We do not use tracking cookies. Your browser's local storage keeps only small preferences, such as the templates you have liked.</p>
              </div>
            </section>

            <footer className="mt-16 pt-8 border-t border-white/5 text-center">
              <p className="text-sm text-gray-500">Last Updated: December 8, 2026</p>
              <p className="text-xs text-gray-600 mt-2">© 2026 PinkCut AI. All rights reserved.</p>
            </footer>

          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Legal;

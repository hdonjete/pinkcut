import React from 'react';
import { Link } from 'react-router-dom';
import { Scissors, Facebook, Linkedin, Instagram } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#030308] pt-24 pb-12 border-t border-white/5 relative overflow-hidden">
      {/* Glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-pink-500/10 blur-[120px] pointer-events-none rounded-full"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20 text-center md:text-left">
          
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start">
            <Link to="/" className="flex items-center gap-2 mb-8 group">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-[#ff4fa3] text-white shadow-[0_0_15px_rgba(255,79,163,0.5)] group-hover:shadow-[0_0_25px_rgba(255,79,163,0.8)] transition-all duration-300">
                <Scissors size={20} className="transform -rotate-45" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                PinkCut <span className="text-[#ff4fa3]">AI</span>
              </span>
            </Link>
            <p className="text-white/40 text-sm font-bold leading-relaxed mb-8 max-w-sm uppercase tracking-widest">
              The world's most advanced AI for background removal. Designed to bring your creativity to life with a single click.
            </p>
            <div className="flex gap-4">
              {[
                { Icon: Facebook, url: "https://www.facebook.com/techboxplus/" },
                { Icon: Instagram, url: "https://www.instagram.com/techbox.plus/" },
                { Icon: Linkedin, url: "https://www.linkedin.com/company/techboxplus" }
              ].map((social, i) => (
                <a 
                  key={i} 
                  href={social.url} 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 rounded-2xl glass-panel flex items-center justify-center text-white/40 hover:text-white hover:bg-pink-500/20 hover:border-pink-500/50 transition-all duration-300"
                >
                  <social.Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Links 1 */}
          <div>
            <h4 className="text-xs font-black text-white/20 uppercase tracking-[0.3em] mb-8">Tools</h4>
            <ul className="flex flex-col gap-4 text-sm font-bold uppercase tracking-widest text-white/50">
              <li><Link to="/editor" className="hover:text-pink-400 transition-colors italic">Remove BG</Link></li>
              <li><Link to="/editor" className="hover:text-pink-400 transition-colors italic">Refine Edges</Link></li>
              <li><Link to="/templates" className="hover:text-pink-400 transition-colors italic">BG Library</Link></li>
            </ul>
          </div>

          {/* Links 2 */}
          <div>
            <h4 className="text-xs font-black text-white/20 uppercase tracking-[0.3em] mb-8">Resource</h4>
            <ul className="flex flex-col gap-4 text-sm font-bold uppercase tracking-widest text-white/50">
              <li><Link to="/blog" className="hover:text-pink-400 transition-colors italic">Blog AI</Link></li>
              <li><Link to="/help" className="hover:text-pink-400 transition-colors italic">Help Center</Link></li>
              <li><Link to="/help#tutorial" className="hover:text-pink-400 transition-colors italic">Tutorial</Link></li>
            </ul>
          </div>

          {/* Links 3 */}
          <div>
            <h4 className="text-xs font-black text-white/20 uppercase tracking-[0.3em] mb-8">Details</h4>
            <ul className="flex flex-col gap-4 text-sm font-bold uppercase tracking-widest text-white/50">
              <li><Link to="/privacy" className="hover:text-pink-400 transition-colors italic">Privacy</Link></li>
              <li><Link to="/terms" className="hover:text-pink-400 transition-colors italic">Legal</Link></li>
              <li><Link to="/terms" className="hover:text-pink-400 transition-colors italic">Terms</Link></li>
              <li><Link to="/privacy" className="hover:text-pink-400 transition-colors italic">Cookies</Link></li>
            </ul>
          </div>

        </div>

        <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-[10px] font-black uppercase tracking-[0.5em] text-white/20 italic order-2 md:order-1">
            © {new Date().getFullYear()} PinkCut AI Studio — All Rights Reserved
          </div>
          
          <div className="flex items-center gap-8 order-1 md:order-2">
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-pink-500/40 animate-pulse hidden sm:inline">Running Globally</span>
            <div className="h-4 w-px bg-white/5 hidden sm:block"></div>
            <a 
              href="https://www.techboxplus.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-2 group cursor-pointer"
            >
              <span className="text-[9px] uppercase tracking-[0.2em] text-white/20 group-hover:text-white/40 transition-colors">Produced by</span>
              <span className="text-white text-base font-black not-italic tracking-tighter group-hover:text-pink-500 transition-colors">TechBox<span className="text-pink-500 group-hover:text-white">+</span></span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

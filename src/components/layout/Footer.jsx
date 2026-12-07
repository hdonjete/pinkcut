import { Link } from 'react-router-dom';
import { Scissors, Facebook, Linkedin, Instagram } from 'lucide-react';

const columns = [
  {
    title: 'Tools',
    links: [
      { label: 'Remove Background', to: '/editor' },
      { label: 'Refine Edges', to: '/editor' },
      { label: 'Templates', to: '/templates' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Blog', to: '/blog' },
      { label: 'Help Center', to: '/help' },
      { label: 'Tutorial', to: '/help#tutorial' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
      { label: 'Cookies', to: '/privacy' },
    ],
  },
];

const socials = [
  { Icon: Facebook, url: 'https://www.facebook.com/techboxplus/', label: 'Facebook' },
  { Icon: Instagram, url: 'https://www.instagram.com/techbox.plus/', label: 'Instagram' },
  { Icon: Linkedin, url: 'https://www.linkedin.com/company/techboxplus', label: 'LinkedIn' },
];

const Footer = () => {
  return (
    <footer className="bg-[#030308] pt-20 pb-10 border-t border-white/5 relative overflow-hidden">
      {/* Glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-[#ff4fa3]/10 blur-[120px] pointer-events-none rounded-full"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16 text-center md:text-left">

          {/* Brand */}
          <div className="flex flex-col items-center md:items-start">
            <Link to="/" className="flex items-center gap-2 mb-5 group">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-[#ff4fa3] text-white shadow-[0_0_15px_rgba(255,79,163,0.5)] group-hover:shadow-[0_0_25px_rgba(255,79,163,0.8)] transition-all duration-300">
                <Scissors size={20} className="transform -rotate-45" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                PinkCut <span className="text-[#ff4fa3]">AI</span>
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6 max-w-xs">
              Free AI background remover that runs in your browser. Upload a photo, get a clean cutout and download it in full HD.
            </p>
            <div className="flex gap-3">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-10 h-10 rounded-xl glass-panel flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#ff4fa3]/20 hover:border-[#ff4fa3]/50 transition-all duration-300"
                >
                  <social.Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold text-white mb-5">{col.title}</h4>
              <ul className="flex flex-col gap-3 text-sm text-gray-400">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="hover:text-[#ff4fa3] transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
          <p className="order-2 md:order-1">
            © {new Date().getFullYear()} PinkCut AI. All rights reserved.
          </p>

          <a
            href="https://www.techboxplus.com"
            target="_blank"
            rel="noopener noreferrer"
            className="order-1 md:order-2 flex items-center gap-2 group"
          >
            <span className="group-hover:text-gray-400 transition-colors">Produced by</span>
            <span className="text-white font-bold tracking-tight group-hover:text-[#ff4fa3] transition-colors">
              TechBox<span className="text-[#ff4fa3] group-hover:text-white">+</span>
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

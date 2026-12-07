import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Scissors, Menu, X, ArrowRight } from 'lucide-react';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  // The menu remembers the page it was opened on, so it closes itself when the route changes
  const [menuOpenPath, setMenuOpenPath] = useState(null);
  const mobileMenuOpen = menuOpenPath === location.pathname;
  const setMobileMenuOpen = (open) => setMenuOpenPath(open ? location.pathname : null);

  // Handle sticky navbar blur effect on scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Templates', path: '/templates' },
    { name: 'Blog', path: '/blog' }
  ];

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-[#0f0f12]/80 backdrop-blur-md border-b border-white/10 py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="container mx-auto px-6 lg:px-12 flex items-center justify-between">
        
        {/* LOGO */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-[#ff4fa3] text-white shadow-[0_0_15px_rgba(255,79,163,0.5)] group-hover:shadow-[0_0_25px_rgba(255,79,163,0.8)] transition-all duration-300">
            <Scissors size={20} className="transform -rotate-45" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white hidden sm:block">
            PinkCut <span className="text-[#ff4fa3]">AI</span>
          </span>
        </Link>

        {/* DESKTOP MENU - Center */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              to={link.path}
              className={`text-sm font-medium transition-colors hover:text-[#ff4fa3] ${
                location.pathname === link.path ? 'text-[#ff4fa3]' : 'text-gray-300'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* DESKTOP CTA - Right */}
        <div className="hidden md:flex items-center">
          <Link to="/editor" className="px-5 py-2.5 text-sm font-medium rounded-full btn-primary flex items-center gap-2">
            Open Editor <ArrowRight size={16} />
          </Link>
        </div>

        {/* MOBILE MENU TOGGLE */}
        <button 
          className="md:hidden text-gray-300 hover:text-white p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* MOBILE MENU DROPDOWN */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-[#0f0f12] border-b border-white/10 glass-panel shadow-2xl py-4 px-6 flex flex-col gap-4 animate-in slide-in-from-top duration-300">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              to={link.path}
              className="text-lg font-medium text-gray-300 hover:text-[#ff4fa3] py-2 border-b border-white/5"
            >
              {link.name}
            </Link>
          ))}
          
          <Link to="/editor" onClick={() => setMobileMenuOpen(false)} className="mt-4 w-full py-3 block text-center rounded-xl btn-primary font-medium">
            Open Editor
          </Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;

import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Scissors, Menu, X, LogOut, User as UserIcon } from 'lucide-react';

const Navbar = ({ user, onLogout }) => {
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

        {/* DESKTOP AUTH - Right */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#ff4fa3] to-[#7b61ff] flex items-center justify-center text-[10px] font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-200">{user.name}</span>
              </div>
              <button 
                onClick={onLogout}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-all"
                title="Log Out"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
                Log In
              </Link>
              <Link to="/signup" className="px-5 py-2.5 text-sm font-medium rounded-full btn-primary">
                Sign Up
              </Link>
            </>
          )}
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
          {user && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#ff4fa3] to-[#7b61ff] flex items-center justify-center text-sm font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white">{user.name}</span>
                <span className="text-xs text-gray-500">{user.email}</span>
              </div>
            </div>
          )}
          
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              to={link.path}
              className="text-lg font-medium text-gray-300 hover:text-[#ff4fa3] py-2 border-b border-white/5"
            >
              {link.name}
            </Link>
          ))}
          
          <div className="flex flex-col gap-3 mt-4">
            {user ? (
               <button 
                 onClick={() => { onLogout(); setMobileMenuOpen(false); }}
                 className="w-full py-3 flex items-center justify-center gap-2 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 font-medium"
               >
                 <LogOut size={18} />
                 Log Out
               </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="w-full py-3 block text-center rounded-xl bg-white/5 border border-white/10 font-medium">
                  Log In
                </Link>
                <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="w-full py-3 block text-center rounded-xl btn-primary font-medium">
                  Sign Up Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

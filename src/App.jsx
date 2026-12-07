import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import { useState, useEffect, lazy, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { getInitialUser, onAuthChange, signOut } from './lib/auth';

// Lazy load pages for performance
const Home = lazy(() => import('./pages/Home'));
const Editor = lazy(() => import('./pages/Editor'));
const Blog = lazy(() => import('./pages/Blog'));
const Templates = lazy(() => import('./pages/Templates'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Legal = lazy(() => import('./pages/Legal'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const NotFound = lazy(() => import('./pages/NotFound'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Help = lazy(() => import('./pages/Help'));

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function App() {
  const [user, setUser] = useState(getInitialUser);

  // Keep the navbar in sync with login / logout (Supabase or demo mode)
  useEffect(() => onAuthChange((nextUser) => setUser(nextUser)), []);

  const logout = () => {
    signOut().catch((err) => console.error('Logout failed:', err));
  };

  return (
    <Router>
      <ScrollToTop />
      <div className="min-h-screen bg-[#0f0f12] text-white selection:bg-[#ff4fa3] selection:text-white flex flex-col font-sans">
        {/* Global Navigation Bar */}
        <Navbar user={user} onLogout={logout} />
        
        {/* Main Content Area */}
        <main className="flex-1 flex flex-col relative w-full pt-16"> 
          {/* Subtle Background Glow Effect for the whole app */}
          <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#ff4fa3] rounded-full blur-[150px] opacity-20 pointer-events-none z-0"></div>
          <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#7b61ff] rounded-full blur-[150px] opacity-10 pointer-events-none z-0"></div>
          
          <div className="relative z-10 w-full flex-1 flex flex-col">
            <Suspense fallback={
              <div className="flex-1 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-white/10 border-t-[#ff4fa3] rounded-full animate-spin"></div>
              </div>
            }>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/editor" element={<Editor />} />
                <Route path="/templates" element={<Templates />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:id" element={<BlogPost />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/help" element={<Help />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/terms" element={<Legal />} />
                <Route path="/privacy" element={<Legal />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </div>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;

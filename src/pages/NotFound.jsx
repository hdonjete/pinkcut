import { Link } from 'react-router-dom';
import { Scissors, ArrowLeft } from 'lucide-react';
import useSeo from '../seo/useSeo';
import { notFoundSeo } from '../seo/site';

const NotFound = () => {
  useSeo(notFoundSeo());
  return (
  <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24">
    <div className="w-16 h-16 rounded-2xl bg-[#ff4fa3]/15 border border-[#ff4fa3]/30 flex items-center justify-center text-[#ff4fa3] mb-8">
      <Scissors size={32} className="transform -rotate-45" />
    </div>
    <p className="text-sm font-bold tracking-[0.3em] uppercase text-[#ff4fa3] mb-3">404</p>
    <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Page not found</h1>
    <p className="text-gray-400 max-w-md mb-10">
      The page you're looking for doesn't exist or has been moved.
    </p>
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Link to="/" className="btn-primary px-6 py-3 rounded-full font-bold flex items-center gap-2">
        <ArrowLeft size={16} /> Back to Home
      </Link>
      <Link to="/editor" className="px-6 py-3 rounded-full font-bold bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
        Open Editor
      </Link>
    </div>
  </div>
  );
};

export default NotFound;

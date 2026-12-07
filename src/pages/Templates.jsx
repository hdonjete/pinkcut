import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Download, Heart, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useSeo from '../seo/useSeo';
import { pageSeo } from '../seo/site';

const categories = ["All", "Social Media", "E-commerce", "Profile Pics", "YouTube", "Marketing"];

const initialTemplates = [
  { id: 1, title: "Product Showcase", category: "E-commerce", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop", color: "from-blue-500/20 to-cyan-500/20" },
  { id: 2, title: "Instagram Post", category: "Social Media", image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=800&auto=format&fit=crop", color: "from-[#ff4fa3]/20 to-purple-500/20" },
  { id: 3, title: "Modern Avatar", category: "Profile Pics", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop", color: "from-emerald-500/20 to-teal-500/20" },
  { id: 4, title: "YouTube Thumbnail", category: "YouTube", image: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=800&auto=format&fit=crop", color: "from-red-500/20 to-orange-500/20" },
  { id: 5, title: "Sneaker Drop", category: "E-commerce", image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&auto=format&fit=crop", color: "from-slate-500/20 to-gray-500/20" },
  { id: 6, title: "Cyberpunk Glow", category: "Marketing", image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?q=80&w=800&auto=format&fit=crop", color: "from-pink-500/20 to-rose-500/20" },
  { id: 7, title: "Minimalist Watch", category: "E-commerce", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop", color: "from-gray-500/20 to-zinc-500/20" },
  { id: 8, title: "Neon Portrait", category: "Profile Pics", image: "https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?q=80&w=800&auto=format&fit=crop", color: "from-indigo-500/20 to-blue-500/20" },
];

const Templates = () => {
  useSeo(pageSeo('/templates'));
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const [liked, setLiked] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pinkcut_liked_templates')) || []; } catch { return []; }
  });

  const toggleLike = (id) => {
    setLiked((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem('pinkcut_liked_templates', JSON.stringify(next));
      return next;
    });
  };

  const filteredTemplates = initialTemplates.filter(t => 
    (activeCategory === "All" || t.category === activeCategory) &&
    t.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full min-h-screen pt-20 pb-24 px-6 md:px-12 max-w-7xl mx-auto">
      
      {/* HEADER SECTION */}
      <div className="text-center mb-16">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight"
        >
          Photo <span className="text-gradient">Templates</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10"
        >
          Pick a sample photo to try PinkCut AI, or use one as a starting point for product shots, social posts and profile pictures.
        </motion.p>

        {/* SEARCH BAR */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="max-w-2xl mx-auto relative group"
        >
          <div className="absolute inset-0 bg-[#ff4fa3] blur-xl opacity-20 group-hover:opacity-30 transition-opacity rounded-full"></div>
          <div className="relative flex items-center bg-[#1a1a24] border border-white/10 rounded-full px-6 py-4 glass-panel">
            <Search className="text-gray-400 mr-3" />
            <input 
              type="text" 
              placeholder="Search templates, e.g. Instagram or Sneaker" 
              className="bg-transparent border-none outline-none text-white w-full text-lg placeholder:text-gray-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </motion.div>
      </div>

      {/* CATEGORIES PILLS */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
        {categories.map((cat, index) => (
          <motion.button
            key={cat}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 + (index * 0.05) }}
            onClick={() => setActiveCategory(cat)}
            className={`px-6 py-2.5 rounded-full font-medium transition-all duration-300 ${
              activeCategory === cat 
                ? 'bg-[#ff4fa3] text-white shadow-[0_0_20px_rgba(255,79,163,0.4)]' 
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'
            }`}
          >
            {cat}
          </motion.button>
        ))}
      </div>

      {/* TEMPLATES GRID */}
      {filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTemplates.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (index % 4) }}
              className="group cursor-pointer rounded-2xl overflow-hidden glass-panel border border-white/5 bg-[#141418] hover:border-[#ff4fa3]/40 transition-all duration-300 hover:shadow-[0_10px_40px_-10px_rgba(255,79,163,0.2)]"
            >
              <div className="relative aspect-[4/5] overflow-hidden">
                {/* Gradient Background simulation */}
                <div className={`absolute inset-0 bg-gradient-to-br ${template.color} z-0 group-hover:scale-110 transition-transform duration-700`}></div>
                
                {/* Template Image */}
                <img 
                  src={template.image} 
                  alt={template.title}
                  className="w-full h-full object-cover relative z-10 mix-blend-overlay opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                />

                {/* Hover overlay actions */}
                <div className="absolute inset-0 bg-black/60 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-4">
                  <button onClick={() => navigate("/editor", { state: { templateUrl: template.image } })} className="btn-primary px-6 py-2 rounded-full font-bold flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    Use Template <ArrowRight size={16} />
                  </button>
                </div>
                
                {/* Category badge */}
                <div className="absolute top-4 left-4 z-20 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold border border-white/10">
                  {template.category}
                </div>

                {/* Like button */}
                <button
                  onClick={() => toggleLike(template.id)}
                  title={liked.includes(template.id) ? 'Unlike' : 'Like'}
                  aria-pressed={liked.includes(template.id)}
                  className={`absolute top-4 right-4 z-30 w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center border transition-colors ${liked.includes(template.id) ? 'bg-[#ff4fa3] text-white border-[#ff4fa3]' : 'bg-black/50 border-white/10 hover:bg-[#ff4fa3] hover:text-white hover:border-[#ff4fa3]'}`}
                >
                  <Heart size={14} fill={liked.includes(template.id) ? 'currentColor' : 'none'} />
                </button>
              </div>

              <div className="p-5 relative z-20 bg-[#141418]">
                <h3 className="text-lg font-bold text-white mb-1">{template.title}</h3>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>Free</span>
                  <a
                    href={template.image.replace('w=800', 'w=2000')}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open full-size image"
                    className="hover:text-white transition-colors"
                  >
                    <Download size={16} />
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search size={32} className="text-gray-500" />
          </div>
          <h3 className="text-2xl font-bold mb-2">No templates found</h3>
          <p className="text-gray-400 max-w-md mx-auto">
            We couldn't find any templates matching "{searchQuery}". Try a different search term or category.
          </p>
          <button 
            onClick={() => {setSearchQuery(""); setActiveCategory("All");}}
            className="mt-6 px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors font-medium"
          >
            Clear Search
          </button>
        </div>
      )}
    </div>
  );
};

export default Templates;

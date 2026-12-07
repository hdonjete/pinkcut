import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { blogData } from '../data/blogData';
import useSeo from '../seo/useSeo';
import { pageSeo } from '../seo/site';

const Blog = () => {
  useSeo(pageSeo('/blog'));
  const posts = blogData;

  return (
    <div className="pt-24 pb-16 min-h-screen">
      
      <div className="container mx-auto px-6 lg:px-12">
        
        {/* Header */}
        <div className="max-w-3xl mb-16">
          <div className="inline-block px-4 py-2 rounded-full glass-panel mb-6 border-[#7b61ff]/30 text-sm font-medium text-[#7b61ff]">
            Tips & Tutorials
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="text-gradient">PinkCut</span> Blog
          </h1>
          <p className="text-xl text-gray-400">
            Learn how to edit photos like a pro, boost your e-commerce sales, and get the most out of AI background removal.
          </p>
        </div>

        {/* Blog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <article key={post.id} className="glass-panel group rounded-2xl overflow-hidden hover:-translate-y-2 transition-transform duration-300">
              {/* Image */}
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={post.image} 
                  alt={post.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f12] to-transparent opacity-80"></div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
                  <div className="flex items-center gap-1">
                    <Calendar size={14} className="text-[#ff4fa3]" />
                    {post.date}
                  </div>
                  <div className="flex items-center gap-1">
                    <User size={14} className="text-[#7b61ff]" />
                    {post.author}
                  </div>
                </div>
                
                <h3 className="text-xl font-bold mb-3 group-hover:text-[#ff4fa3] transition-colors line-clamp-2">
                  {post.title}
                </h3>
                
                <p className="text-gray-400 text-sm mb-6 line-clamp-3 leading-relaxed">
                  {post.excerpt}
                </p>
                
                <Link to={`/blog/${post.id}`} className="inline-flex items-center gap-2 text-sm font-bold text-white group-hover:gap-3 transition-all">
                  Read Article <ArrowRight size={16} className="text-[#ff4fa3]" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Blog;

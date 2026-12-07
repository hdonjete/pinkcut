import { useParams, Link } from 'react-router-dom';
import { Calendar, User, ArrowLeft, Scissors, Check, MessageSquare, Share2, Linkedin, Instagram, Facebook } from 'lucide-react';
import { motion } from 'framer-motion';
import { blogData } from '../data/blogData';
import useSeo from '../seo/useSeo';
import { blogPostSeo, notFoundSeo } from '../seo/site';

const BlogPost = () => {
  const { id } = useParams();
  const post = blogData.find(p => p.id === parseInt(id));
  useSeo(post ? blogPostSeo(post) : notFoundSeo());

  if (!post) {
    return (
      <div className="pt-32 pb-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Post not found</h2>
        <Link to="/blog" className="btn-primary px-6 py-2 rounded-full inline-block">Back to Blog</Link>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 min-h-screen relative overflow-hidden">
      {/* SEO Optimized Article Structure */}
      <article className="container mx-auto px-6 lg:px-12 max-w-4xl relative z-10">
        
        {/* Breadcrumbs / Back button */}
        <Link to="/blog" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 group">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Back to Articles
        </Link>

        {/* Hero Meta */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-6 text-[#ff4fa3] font-bold text-sm tracking-widest uppercase">
            <div className="w-10 h-0.5 bg-[#ff4fa3]"></div>
            {post.category || 'Tutorial'}
          </div>
          
          <h1 className="text-4xl md:text-6xl font-black mb-8 leading-tight">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-6 text-gray-400 text-sm border-b border-white/5 pb-8 mb-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ff4fa3] to-[#7b61ff] flex items-center justify-center text-[10px] font-bold text-white uppercase">
                {post.author.charAt(0)}
              </div>
              <span className="font-bold text-white/80">{post.author}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-[#ff4fa3]" />
              {post.date}
            </div>
            <div className="flex items-center gap-2">
              <MessageSquare size={16} className="text-[#7b61ff]" />
              {post.readTime || '8 min read'}
            </div>
          </div>
        </motion.div>

        {/* Featured Image */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative h-[400px] md:h-[500px] rounded-3xl overflow-hidden mb-16 shadow-2xl border border-white/10"
        >
          <img 
            src={post.image} 
            alt={post.title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f12] via-transparent to-transparent"></div>
        </motion.div>

        {/* Article Content - SEO Optimized Layout */}
        <div className="prose prose-invert prose-pink max-w-none">
          {post.content.map((section, idx) => (
            <div key={idx} className="mb-12">
              {section.heading && (
                <h2 className="text-3xl font-bold mb-6 text-white flex items-center gap-3">
                  <span className="text-[#ff4fa3] font-black">{idx + 1}.</span> {section.heading}
                </h2>
              )}
              {section.text && (
                <p className="text-gray-300 text-lg leading-relaxed mb-6">
                  {section.text}
                </p>
              )}
              {section.image && (
                <div className="relative h-[300px] md:h-[400px] rounded-2xl overflow-hidden mb-8 shadow-xl border border-white/5">
                  <img 
                    src={section.image} 
                    alt={section.heading || 'Article imagery'} 
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              {section.list && (
                <ul className="space-y-4 mb-8">
                  {section.list.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-gray-300">
                      <div className="mt-1.5 w-5 h-5 rounded-full bg-pink-500/10 flex items-center justify-center flex-shrink-0">
                        <Check size={12} className="text-[#ff4fa3]" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        {/* Call to Action - Internal Linking */}
        <div className="mt-20 p-10 rounded-3xl bg-gradient-to-br from-[#1a1a21] to-[#0f0f12] border border-pink-500/20 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#ff4fa3]/10 blur-[100px] pointer-events-none"></div>
          
          <div className="relative z-10 text-center md:text-left md:flex items-center justify-between gap-8">
            <div>
              <h3 className="text-3xl font-black mb-4">Start Creating for Free!</h3>
              <p className="text-gray-400 mb-0">Experience the world's most advanced AI background remover today.</p>
            </div>
            <Link to="/editor" className="mt-8 md:mt-0 flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-[#ff4fa3] text-white font-black hover:shadow-[0_0_20px_rgba(255,79,163,0.4)] transition-all group uppercase tracking-widest text-sm">
              <Scissors size={20} className="transform -rotate-45" />
              Try PinkCut AI Now
            </Link>
          </div>
        </div>

        {/* Share & Footer Section */}
        <div className="mt-16 pt-10 border-t border-white/5 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Share Article</span>
            <div className="flex gap-2">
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
                  className="w-10 h-10 rounded-xl glass-panel flex items-center justify-center hover:text-[#ff4fa3] transition-all"
                >
                  <social.Icon size={18} />
                </a>
              ))}
            </div>
          </div>
          <p className="text-xs text-gray-600 font-medium">Produced by TechBox+ for PinkCut AI Studio</p>
        </div>

      </article>

      {/* Decorative Blur Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#ff4fa3] rounded-full blur-[180px] opacity-10 pointer-events-none"></div>
    </div>
  );
};

export default BlogPost;

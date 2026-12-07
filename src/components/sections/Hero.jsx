import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, UploadCloud, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

// Random particles are generated once, outside of render
const makeParticles = () =>
  Array.from({ length: 20 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100, // percentage
    y: -10 + Math.random() * 20, // start slightly above or near top
    drift: (Math.random() - 0.5) * 10, // sideways drift in vw
    size: Math.random() * 4 + 2, // 2px to 6px
    duration: Math.random() * 15 + 10, // 10s to 25s
    delay: Math.random() * 5,
    opacity: Math.random() * 0.4 + 0.1
  }));

const Hero = () => {
  const navigate = useNavigate();
  const [particles] = useState(makeParticles);
  const [error, setError] = useState(null);

  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles?.length > 0) {
      // Navigate to editor and pass the file via state
      navigate('/editor', { state: { file: acceptedFiles[0] } });
    }
  }, [navigate]);

  const onDropRejected = useCallback(rejections => {
    const code = rejections?.[0]?.errors?.[0]?.code;
    setError(
      code === 'file-too-large' ? 'That image is larger than 20MB. Please choose a smaller file.'
      : code === 'file-invalid-type' ? 'Unsupported file type. Please upload a JPG, PNG or WEBP image.'
      : 'Please upload a single JPG, PNG or WEBP image.'
    );
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    onDragEnter: () => setError(null),
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp']
    },
    maxFiles: 1,
    maxSize: MAX_FILE_SIZE
  });

  return (
    <section className="relative min-h-[80vh] flex items-center pt-16 pb-12 overflow-hidden">
      {/* Animated Floating Particles Background */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full bg-gradient-to-b from-[#ff4fa3] to-transparent"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: particle.size,
              height: particle.size * 4,
              opacity: particle.opacity,
            }}
            animate={{
              y: ['0vh', '110vh'],
              x: ['0vw', `${particle.drift}vw`]
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              ease: "linear",
              delay: particle.delay
            }}
          />
        ))}
      </div>
      
      <div className="container mx-auto px-6 lg:px-12 flex flex-col lg:flex-row items-center gap-16 relative z-10">
        
        {/* CENTERED CONTENT */}
        <div className="w-full flex flex-col items-center justify-center text-center max-w-4xl mx-auto">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel mb-6 border-[#ff4fa3]/30 text-sm font-medium text-[#ff7ac3]"
          >
            <Sparkles size={16} />
            <span>100% Free & Automatic AI</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-4 leading-tight text-center"
          >
            Remove Image <br /> Background
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-300 font-medium mb-12 flex flex-wrap items-center justify-center gap-2"
          >
            <span>100% Automatically and</span>
            <span className="bg-[#ff4fa3]/20 text-[#ff4fa3] px-3 py-1 rounded-md font-bold text-lg">Free</span>
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="w-full max-w-lg mt-4"
          >
            <div 
              {...getRootProps()} 
              className={`bg-[#1a1a24] p-8 md:p-12 rounded-3xl border shadow-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 relative overflow-hidden group ${
                isDragActive ? 'border-[#ff4fa3] bg-[#ff4fa3]/10 shadow-[0_0_50px_rgba(255,79,163,0.3)]' : 'border-white/10 hover:border-[#ff4fa3]/50 hover:bg-[#1a1a24]/80'
              }`}
            >
              {/* Background Glow */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-32 bg-[#ff4fa3] blur-[100px] opacity-10 group-hover:opacity-30 transition-opacity duration-500 pointer-events-none"></div>

              <input {...getInputProps()} />
              
              <div className="relative z-10 w-full flex flex-col items-center">
                <button className="btn-primary w-full py-6 rounded-2xl text-2xl font-bold flex flex-col items-center justify-center gap-3 shadow-[0_0_40px_rgba(255,79,163,0.3)] group-hover:shadow-[0_0_60px_rgba(255,79,163,0.5)] group-hover:scale-[1.02] transition-all duration-300 pointer-events-none">
                  <UploadCloud size={36} className={isDragActive ? "animate-bounce" : ""} />
                  Upload Image
                </button>
                
                <p className="mt-6 text-gray-400 font-medium">
                  or drop a file here <span className="text-gray-500">(JPG, PNG, WEBP · up to 20MB)</span>
                </p>
              </div>
            </div>
            {error && (
              <div role="alert" className="mt-4 flex items-start gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200 text-left">
                <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}
          </motion.div>
          
          {/* Trust Indicators */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-12 flex items-center justify-center gap-4 text-sm text-gray-500 font-medium"
          >
            <div className="flex -space-x-2">
              {[
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&h=64',
                'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=64&h=64',
                'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=64&h=64',
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=64&h=64'
              ].map((img, i) => (
                <img key={i} src={img} alt="User avatar" className="w-8 h-8 rounded-full border-2 border-[#1a1a24] bg-[#3f3f46] object-cover" />
              ))}
            </div>
            <p>Trusted by <span className="text-white">100,000+</span> creators</p>
          </motion.div>
        </div>

        {/* (Right side previously contained the slider, now removed per user request) */}
        
      </div>
    </section>
  );
};

export default Hero;

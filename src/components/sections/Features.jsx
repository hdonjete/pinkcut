import { motion } from 'framer-motion';
import { Zap, Shield, Image as ImageIcon, Layers, UploadCloud, Smartphone } from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: <Zap size={24} className="text-[#ff4fa3]" />,
      title: 'Lightning Fast',
      description: 'Get your transparent images in seconds. Our AI model processes standard photos almost instantly.'
    },
    {
      icon: <Layers size={24} className="text-[#7b61ff]" />,
      title: 'Unmatched Quality',
      description: 'Handles complex edges like hair, fur, and delicate objects with pixel-perfect precision.'
    },
    {
      icon: <UploadCloud size={24} className="text-[#ff7ac3]" />,
      title: 'Batch Processing',
      description: 'Coming soon: Upload dozens of images at once and let our AI handle the heavy lifting for you.'
    },
    {
      icon: <ImageIcon size={24} className="text-[#ff4fa3]" />,
      title: 'Studio Backgrounds',
      description: 'Replace removed backgrounds with solid colors, gradients, or professional studio settings.'
    },
    {
      icon: <Shield size={24} className="text-[#7b61ff]" />,
      title: 'Privacy First',
      description: 'Your images are processed securely and deleted automatically. We never use your photos for training.'
    },
    {
      icon: <Smartphone size={24} className="text-[#ff7ac3]" />,
      title: 'Mobile Ready',
      description: 'Edit on the go. Our platform is fully optimized to work flawlessly on your smartphone or tablet.'
    }
  ];

  return (
    <section className="py-24 relative overflow-hidden" id="features">
      {/* Decorative Gradients */}
      <div className="absolute top-1/2 left-0 w-64 h-64 bg-[#ff4fa3] rounded-full blur-[100px] opacity-10 pointer-events-none"></div>
      
      <div className="container mx-auto px-6 lg:px-12 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-6"
          >
            Better than the rest. <br />
            <span className="text-gradient">Built for professionals.</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-gray-400 text-lg"
          >
            We've trained our models to handle the toughest edges, giving you agency-quality results without the agency price tag.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="glass-panel p-8 rounded-2xl hover:-translate-y-2 transition-transform duration-300 group"
            >
              <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
              <p className="text-gray-400 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;

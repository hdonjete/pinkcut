import { motion } from 'framer-motion';
import { Zap, Shield, Image as ImageIcon, Layers, Eraser, BadgeCheck } from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: <Zap size={24} className="text-[#ff4fa3]" />,
      title: 'Fast',
      description: 'Get a transparent image in seconds. The AI model downloads once on your first visit, so later photos are even quicker.'
    },
    {
      icon: <Layers size={24} className="text-[#7b61ff]" />,
      title: 'Clean Edges',
      description: 'Handles tricky edges like hair and fur, and gives you soft, natural-looking cutouts.'
    },
    {
      icon: <Eraser size={24} className="text-[#ff7ac3]" />,
      title: 'Refine by Hand',
      description: 'Erase leftovers or restore missing parts with an adjustable brush. Every stroke can be undone.'
    },
    {
      icon: <ImageIcon size={24} className="text-[#ff4fa3]" />,
      title: 'New Backgrounds',
      description: 'Add a white, black or custom color background, a drop shadow, and sizes for Instagram, Stories or YouTube.'
    },
    {
      icon: <Shield size={24} className="text-[#7b61ff]" />,
      title: 'Private by Design',
      description: 'Your photos never leave your device. Background removal runs entirely in your browser.'
    },
    {
      icon: <BadgeCheck size={24} className="text-[#ff7ac3]" />,
      title: 'Free, No Sign-up',
      description: 'No account, no watermark and no limits on resolution. Just open the editor and start.'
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
            Everything you need. <br />
            <span className="text-gradient">Nothing you don't.</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-gray-400 text-lg"
          >
            Professional-looking cutouts without professional software, a subscription or an upload.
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

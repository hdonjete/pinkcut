import { motion } from 'framer-motion';
import { Upload, Cpu, Download } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      num: "01",
      icon: <Upload size={32} className="text-white" />,
      title: "Upload Image",
      desc: "Drag and drop a photo or browse your files. JPG, PNG and WEBP up to 20MB."
    },
    {
      num: "02",
      icon: <Cpu size={32} className="text-white" />,
      title: "AI Processing",
      desc: "The AI finds the main subject and removes the background automatically."
    },
    {
      num: "03",
      icon: <Download size={32} className="text-white" />,
      title: "Download or Edit",
      desc: "Save a transparent PNG right away, or refine the cutout, add a background and resize it."
    }
  ];

  return (
    <section className="py-24 bg-[#141418] relative" id="how-it-works">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-4"
          >
            How <span className="text-[#ff4fa3]">PinkCut</span> Works
          </motion.h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            No manual tracing. Just upload, and download your cutout.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          
          {/* Connecting Line for Desktop */}
          <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-transparent via-[#ff4fa3]/30 to-transparent z-0"></div>

          {steps.map((step, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className="relative z-10 flex flex-col items-center text-center"
            >
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#ff4fa3] to-[#7b61ff] flex items-center justify-center p-[2px] mb-6 shadow-[0_0_30px_rgba(255,79,163,0.3)]">
                <div className="w-full h-full bg-[#0f0f12] rounded-full flex items-center justify-center relative inner-shadow">
                   {step.icon}
                   {/* Step Number Badge */}
                   <div className="absolute -top-2 -right-2 bg-white text-black text-xs font-bold w-8 h-8 rounded-full flex items-center justify-center border-4 border-[#0f0f12]">
                     {step.num}
                   </div>
                </div>
              </div>
              
              <h3 className="text-2xl font-bold text-white mb-3">{step.title}</h3>
              <p className="text-gray-400 leading-relaxed max-w-sm">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;

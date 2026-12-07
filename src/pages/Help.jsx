import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UploadCloud, Wand2, Eraser, Layout, Download, ChevronDown, LifeBuoy } from 'lucide-react';

const steps = [
  {
    Icon: UploadCloud,
    title: 'Upload a photo',
    text: 'Open the Editor and drop in a JPG, PNG or WEBP image (up to 20MB), or pick a template. The background is removed automatically.',
  },
  {
    Icon: Eraser,
    title: 'Refine the cutout',
    text: 'Open Cutout. Use Erase to remove leftover background and Restore to paint back parts the AI removed by mistake. Change the brush size for fine edges.',
  },
  {
    Icon: Wand2,
    title: 'Style it',
    text: 'Pick a background colour (or a custom one), apply an effect, and fine-tune brightness, contrast and saturation in Adjust.',
  },
  {
    Icon: Layout,
    title: 'Fit it for where it goes',
    text: 'In Design, choose a canvas size such as Square for Instagram or 16:9 for YouTube, add padding around the subject and turn on a drop shadow.',
  },
  {
    Icon: Download,
    title: 'Download',
    text: 'Click Download HD to save a full-resolution PNG. Every change can be undone or redone with the arrows in the toolbar.',
  },
];

const faqs = [
  {
    q: 'Is PinkCut AI free?',
    a: 'Yes. Background removal, editing and HD downloads are free.',
  },
  {
    q: 'Are my images uploaded to a server?',
    a: 'No. Background removal runs inside your browser, so your photos stay on your device. The AI model itself is downloaded once the first time you use the Editor.',
  },
  {
    q: 'Why is the first image slow?',
    a: 'On first use your browser downloads the AI model. After that it is cached, and later images are processed much faster.',
  },
  {
    q: 'Which file types are supported?',
    a: 'JPG, PNG and WEBP images up to 20MB. Downloads are PNG files so transparent backgrounds are kept.',
  },
  {
    q: 'The cutout missed part of my subject. What can I do?',
    a: 'Open Cutout in the Editor and use the Restore brush to paint the missing area back in. Use Erase for any background that was left behind.',
  },
  {
    q: 'Do I need an account?',
    a: 'No. You can use the Editor without one. An account only keeps you signed in.',
  },
];

const Help = () => {
  const { hash } = useLocation();
  const [open, setOpen] = useState(0);

  // Support links like /help#tutorial
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 100);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <div className="w-full pt-20 pb-24 px-6 md:px-12 max-w-4xl mx-auto">
      <div className="text-center mb-16">
        <div className="w-14 h-14 mx-auto mb-6 rounded-2xl bg-[#ff4fa3]/15 border border-[#ff4fa3]/30 flex items-center justify-center text-[#ff4fa3]">
          <LifeBuoy size={28} />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
          Help <span className="text-gradient">Center</span>
        </h1>
        <p className="text-gray-400 text-lg">Everything you need to get a clean cutout in under a minute.</p>
      </div>

      <section id="tutorial" className="mb-20 scroll-mt-24">
        <h2 className="text-2xl font-bold mb-8">Tutorial</h2>
        <ol className="space-y-4">
          {steps.map((step, i) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="flex gap-5 p-5 rounded-2xl glass-panel border border-white/5 bg-[#141418]"
            >
              <div className="shrink-0 w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center text-[#ff4fa3]">
                <step.Icon size={20} />
              </div>
              <div>
                <h3 className="font-bold mb-1"><span className="text-gray-500 mr-2">{i + 1}.</span>{step.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{step.text}</p>
              </div>
            </motion.li>
          ))}
        </ol>
        <div className="mt-8 text-center">
          <Link to="/editor" className="btn-primary inline-flex px-6 py-3 rounded-full font-bold">Open the Editor</Link>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24">
        <h2 className="text-2xl font-bold mb-8">Frequently asked questions</h2>
        <div className="space-y-3">
          {faqs.map((item, i) => (
            <div key={item.q} className="rounded-2xl border border-white/5 bg-[#141418] overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold hover:bg-white/5 transition-colors"
              >
                {item.q}
                <ChevronDown size={18} className={`shrink-0 text-gray-500 transition-transform ${open === i ? 'rotate-180' : ''}`} />
              </button>
              {open === i && <p className="px-5 pb-5 text-sm text-gray-400 leading-relaxed">{item.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Help;

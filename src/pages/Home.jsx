import Hero from '../components/sections/Hero';
import HowItWorks from '../components/sections/HowItWorks';
import Features from '../components/sections/Features';

const Home = () => {
  return (
    <div className="flex flex-col w-full">
      {/* 
        The Home page assembles the main landing page sections.
        It is optimized for conversion with a clear Hero CTA, 
        followed by explanation (How It Works) and benefits (Features).
      */}
      <Hero />
      <HowItWorks />
      <Features />
    </div>
  );
};

export default Home;

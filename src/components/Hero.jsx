import React from "react";
import { motion } from "framer-motion";
import { RiArrowRightLine, RiLinkedinLine } from "react-icons/ri";
import { Link as ScrollLink } from "react-scroll";
import ShinyText from './ShinyText/ShinyText';
import StarBorder from './StarBorder/StarBorder';
import { supabase } from "../supabase";

const waveAnimation = {
  initial: { rotate: -10 },
  animate: {
    rotate: [0, 14, -8, 14, -4, 10, 0],
    transition: {
      duration: 2.5,
      repeat: Infinity,
      repeatDelay: 1,
      ease: "easeInOut",
    },
  },
};

const Hero = () => {
  const [profileImage, setProfileImage] = React.useState(null);

  React.useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await supabase.from('profile').select('image').single();
        if (data?.image) setProfileImage(data.image);
      } catch (err) {
      }
    };
    fetchProfile();
  }, []);

  return (
    <section
      id="hero"
      className="relative flex flex-col items-center justify-center text-center min-h-screen overflow-hidden py-10 px-6 sm:px-12 "
    >

      {/* Background & Ambient Animation */}
      <div className="absolute inset-0 bg-[#0d0d0d]">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/2 -left-24 -translate-y-1/2 w-96 h-96 bg-orange-500/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-1/4 right-0 w-[500px] h-[500px] bg-orange-500/10 blur-[150px] rounded-full pointer-events-none" />
      </div>

      {/* Hero Content */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 max-w-4xl mx-auto flex flex-col items-center"
      >
        {/* Profile Image Circle */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mb-5 relative"
        >
          <div className="w-24 h-24 rounded-full border-2 border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden shadow-2xl">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-white/10 animate-pulse" />
            )}
          </div>
        </motion.div>

        {/* Availability Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="mb-4 px-4 py-1.5 rounded-full bg-[#1a1a1a] border border-white/5 inline-flex items-center gap-2.5 shadow-xl"
        >
          <div className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span>
          </div>
          <span className="text-[10px] font-black text-white/90 tracking-[0.1em] uppercase">AVAILABLE NOW</span>
        </motion.div>

        {/* Greeting */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-white/40 text-xs sm:text-sm font-medium flex items-center gap-2"
        >
          <motion.span
            initial="initial"
            animate="animate"
            variants={waveAnimation}
            className="text-base"
          >
            👋
          </motion.span>
          Hey there, I'm
        </motion.p>

        {/* Name */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-7xl sm:text-8xl font-black text-white leading-none tracking-widest mb-6"

        >
          Jenil
        </motion.h1>


        {/* Subtitle */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-md sm:text-lg text-white/70 tracking-tight font-medium"

        >
          <span className="">Digital Marketer</span>
          <span className="mx-3 text-orange-500">•</span>
          <span className="">Content Creator & Strategist</span>
        </motion.h2>

        {/* Divider Line */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.6 }}
          className="w-24 h-[1px] bg-orange-500 mx-auto my-4"
        ></motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-white/40 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto font-medium"
        >
          <ShinyText
            text="I am a passionate digital marketer specializing in creating impactful digital presence using tools like Canva, Microsoft Word, and modern marketing strategies. I focus on delivering creative solutions that drive engagement and grow brands effectively."

            className=" animate-shine"
          />
        </motion.div>


        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-6"
        >
          {/* View My Work */}
          <ScrollLink
            to="projects"
            smooth={true}
            offset={-100}
            duration={500}
            className="group inline-flex text-center items-center gap-2 px-16 md:px-6 py-3 
    bg-orange-500 text-white rounded-lg font-bold text-sm sm:text-base 
    shadow-[0_0_20px_rgba(249,115,22,0.2)]
    transition-all duration-300 
    hover:scale-105 hover:shadow-[0_0_30px_rgba(249,115,22,0.4)] hover:bg-orange-600 cursor-pointer"
          >
            <span>View My Work</span>
            <RiArrowRightLine className="group-hover:translate-x-1 transition-transform duration-300" />
          </ScrollLink>

          {/* Let's Connect */}
          <a
            href="https://www.linkedin.com/in/jenil-hinglajia-7ba073278/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex text-center items-center gap-3 px-16 md:px-6 py-3 
    border-2 border-orange-500/30 text-gray-300 rounded-lg font-semibold text-sm sm:text-base 
    transition-all duration-300 
    hover:scale-105 hover:border-orange-500 hover:text-white hover:bg-orange-500/10 hover:shadow-[0_0_15px_rgba(249,115,22,0.2)]"
          >
            <span>Let’s Connect</span>
            <RiLinkedinLine className="group-hover:scale-110 transition-transform duration-300 group-hover:text-orange-400" />
          </a>
        </motion.div>

      </motion.div>


    </section>
  );
};

export default Hero;

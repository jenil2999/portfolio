import React, { useState, useEffect } from "react";
import { Link as ScrollLink } from "react-scroll";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "../supabase";
import { RiBriefcaseLine, RiUserLine, RiMailLine, RiDownloadLine, RiLoader4Line, RiArrowRightUpLine } from "react-icons/ri";
import StarBorder from "./StarBorder/StarBorder";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [resumeUrl, setResumeUrl] = useState("");

  useEffect(() => {
    // Fetch dynamic resume from Supabase
    const fetchResume = async () => {
      try {
        const { data } = supabase.storage.from('projects').getPublicUrl('site-assets/cv-main.pdf');
        if (data?.publicUrl) {
          const timestamp = localStorage.getItem('resume_updated') || Date.now();
          const bursingUrl = `${data.publicUrl}?t=${timestamp}`;

          const res = await fetch(bursingUrl, { method: 'HEAD' });
          if (res.ok) setResumeUrl(bursingUrl);
        }
      } catch (err) {
        // Silent fail, use static fallback
      }
    };
    fetchResume();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Update background style
      setScrolled(currentScrollY > 50);

      // Add a threshold to prevent jitter
      const scrollThreshold = 10;

      if (Math.abs(currentScrollY - lastScrollY) < scrollThreshold) {
        return;
      }

      // Determine visibility based on scroll direction
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setVisible(false); // Scrolling down → hide
      } else {
        setVisible(true); // Scrolling up or at top → show
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const offset = -100;

  // ✨ Make hide & show durations equal, and use a smoother easing
  const navbarVariants = {
    hidden: {
      opacity: 0,
      y: -60,
      transition: { duration: 0.35, ease: "easeInOut" },
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, ease: "easeInOut" },
    },
  };

  const linkVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.4 },
    }),
  };

  const links = [
    { name: "Projects", to: "projects", icon: <RiBriefcaseLine /> },
    { name: "About", to: "about", icon: <RiUserLine /> },
    { name: "Contact", to: "contact", icon: <RiMailLine /> },
  ];

  return (
    <>
      {/* Desktop Navbar */}
      <motion.nav
        id="navbar"
        variants={navbarVariants}
        initial="visible"
        animate={visible ? "visible" : "hidden"}
        className={`fixed w-full top-0 left-0 z-50 transition-all ${scrolled
          ? "bg-[#0f0f0f]/80 backdrop-blur-md border-b border-white/10"
          : "bg-transparent border-b border-transparent"
          }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex md:items-center md:justify-between justify-center">
          <a href="/" className="text-2xl font-bold text-white transition-all duration-300 cursor-pointer hover:drop-shadow-[0_0_10px_rgba(249,115,22,0.5)]">
            Jenil<span className="text-orange-500">.</span>
          </a>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center space-x-8">
            {links.map((link, i) => (
              <motion.div
                key={link.name}
                custom={i}
                variants={linkVariants}
                initial="hidden"
                animate="visible"
              >
                <ScrollLink
                  to={link.to}
                  smooth={true}
                  offset={offset}
                  duration={500}
                  className="relative text-white/80 hover:text-white font-medium transition-colors duration-300 cursor-pointer group"
                >
                  {link.name}
                  <span className="absolute left-0 -bottom-1 w-0 h-[2px] bg-gradient-to-r from-orange-500 to-orange-400 rounded-full transition-all duration-500 group-hover:w-full"></span>
                </ScrollLink>
              </motion.div>
            ))}

            {/* Resume Button */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
            >
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 px-5 py-2.5 
                border-2 border-orange-500/30 text-gray-300 rounded-lg font-semibold text-sm
                transition-all duration-300 cursor-pointer 
                hover:scale-105 hover:border-orange-500 hover:text-white hover:bg-orange-500/10 hover:shadow-[0_0_12px_rgba(249,115,22,0.2)]"
              >
                <span>Resume</span>
                <RiArrowRightUpLine className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-orange-400" />
              </a>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Navbar */}
      <motion.nav
        className={`md:hidden fixed bottom-2 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-lg backdrop-saturate-150 px-8 py-3 rounded-lg mb-6 flex justify-center items-center gap-8 z-50 border border-white/20 shadow-lg shadow-black/50 transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"
          }`}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeInOut" }}
      >
        {links.map((link, i) => (
          <motion.div
            key={link.name}
            custom={i}
            variants={linkVariants}
            initial="hidden"
            animate="visible"
          >
            <ScrollLink
              to={link.to}
              smooth={true}
              offset={offset}
              duration={500}
              className="nav-link flex flex-col items-center text-white/80 hover:text-white transition-all duration-300 group cursor-pointer"
            >
              <span className="text-lg mb-1">{link.icon}</span>
              <span className="text-xs font-medium">{link.name}</span>
            </ScrollLink>
          </motion.div>
        ))}

        {/* Resume */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center text-white/80 hover:text-white transition-all duration-300 group cursor-pointer"
          >
            <RiDownloadLine className="text-lg mb-1" />
            <span className="text-xs font-medium">Resume</span>
          </a>
        </motion.div>
      </motion.nav>
    </>
  );
};

export default Navbar;

import React, { useState, useEffect } from "react";
import { FaArrowUp } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { animateScroll as scroll } from "react-scroll";


const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  // Show or hide scroll button
  const toggleVisibility = () => {
    if (window.scrollY > 300) setIsVisible(true);
    else setIsVisible(false);
  };

  // Smooth scroll to top
  const scrollToTop = () => {
    scroll.scrollToTop({
      duration: 500,
      smooth: true,
    });
  };


  useEffect(() => {
    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <>


          {/* Scroll To Top Button */}
          <motion.button
            onClick={scrollToTop}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="fixed md:bottom-8 bottom-26 right-8 z-50 p-3 rounded-lg bg-white/90 text-black shadow-lg hover:bg-gray-200 transition-colors duration-300 cursor-pointer"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <FaArrowUp />
            </motion.div>
          </motion.button>
        </>
      )}
    </AnimatePresence>
  );
};

export default ScrollToTop;

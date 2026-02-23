import React, { useEffect, useState, useRef } from "react";
import { motion, animate, useMotionValue, useTransform, useSpring } from "framer-motion";
import {
  RiGithubFill,
  RiLinkedinFill,
  RiBehanceFill,
  RiMailFill,
} from "react-icons/ri";
import { FaKaggle } from "react-icons/fa";

// ✅ Import Supabase from your supabase.js file
import { supabase } from "../supabase";

const Footer = () => {
  const [views, setViews] = useState(null);
  const titleRef = useRef(null);
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest).toLocaleString());

  // Smooth Mouse Tracking for "Liquid" Spotlight
  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);
  const smoothX = useSpring(mouseX, { damping: 25, stiffness: 150 });
  const smoothY = useSpring(mouseY, { damping: 25, stiffness: 150 });

  useEffect(() => {
    const unsubX = smoothX.onChange((v) => titleRef.current?.style.setProperty("--mouse-x", `${v}px`));
    const unsubY = smoothY.onChange((v) => titleRef.current?.style.setProperty("--mouse-y", `${v}px`));
    return () => {
      unsubX();
      unsubY();
    };
  }, [smoothX, smoothY]);

  useEffect(() => {
    if (views !== null) {
      const controls = animate(count, views, { duration: 1 });
      return controls.stop;
    }
  }, [views]);

  const handleMouseMove = (e) => {
    mouseX.set(e.clientX);
    mouseY.set(e.clientY);
  };

  useEffect(() => {
    const fetchAndUpdateViews = async () => {
      try {
        const hasViewed = localStorage.getItem('portfolio_viewed');

        // 1. Get current count
        const { data, error } = await supabase
          .from('views')
          .select('count')
          .eq('id', 'portfolio')
          .single();

        if (data) {
          if (!hasViewed) {
            const newCount = data.count + 1;
            // 2. Update count
            await supabase
              .from('views')
              .update({ count: newCount })
              .eq('id', 'portfolio');

            setViews(newCount);
            localStorage.setItem('portfolio_viewed', 'true');
          } else {
            setViews(data.count);
          }
        } else if (error) {
          // 3. If doesn't exist, create it
          if (error.code === 'PGRST116') { // No rows found
            const { data: newData } = await supabase
              .from('views')
              .insert([{ id: 'portfolio', count: 1 }])
              .select()
              .single();
            if (newData) {
              setViews(newData.count);
              localStorage.setItem('portfolio_viewed', 'true');
            }
          } else {
            console.error("Supabase Error:", error);
          }
        }
      } catch (error) {
        console.error("🔥 Error fetching/updating views:", error);
      }
    };

    fetchAndUpdateViews();
  }, []);

  return (
    <>



      {/* JENIL Signature Text */}
      <div
        className="hidden md:flex items-center justify-center w-full mb-[-50px] overflow-hidden select-none"
        onMouseMove={handleMouseMove}
      >
        <motion.h1
          ref={titleRef}
          className="metal-text-group text-[15vw] font-black uppercase cursor-pointer flex justify-center gap-[2vw]"
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
        >
          {"JENIL".split("").map((letter, i) => (
            <motion.span
              key={i}
              data-text={letter}
              variants={{
                initial: { opacity: 0, y: 50 },
                animate: {
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: 0.8,
                    delay: i * 0.1,
                    ease: [0.215, 0.61, 0.355, 1]
                  }
                }
              }}
              className="metal-text inline-block"
            >
              {letter}
            </motion.span>
          ))}
        </motion.h1>
      </div>

      {/* Animated Separator */}
      <div className="flex items-center justify-center w-full mt-10 overflow-hidden">
        <motion.div
          className="relative h-[3px] w-[40%] rounded-full bg-gradient-to-l from-orange-500/50 via-orange-500/10 to-transparent"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          style={{ originX: 1 }}
          viewport={{ once: true, amount: 0.3 }}
        />
        <motion.div
          className="w-3 h-3 mx-2 rounded-full bg-orange-500"
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          viewport={{ once: true }}
        ></motion.div>
        <motion.div
          className="relative h-[3px] w-[40%] rounded-full bg-gradient-to-r from-orange-500/50 via-orange-500/10 to-transparent"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          style={{ originX: 0 }}
          viewport={{ once: true, amount: 0.3 }}
        />
      </div>

      {/* Footer Section */}
      <motion.footer
        className="py-10 md:py-6 mb-20 md:mb-0"
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
        viewport={{ once: true, amount: 0.3 }}
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col justify-center items-center gap-2 text-center">
            {/* Social Links */}
            <motion.div
              className="flex gap-6"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
            >
              {[
                { icon: <RiLinkedinFill />, link: "https://www.linkedin.com/in/jenil-hinglajia-7ba073278/" },
                // { icon: <RiBehanceFill />, link: "https://www.behance.net/aryanh" },
                { icon: <RiMailFill />, link: "mailto:hinglajiajenil@gmail.com" },
              ].map((item, i) => (
                <motion.a
                  key={i}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/60 hover:text-orange-500 transition-all hover:scale-110 text-xl"
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 200 }}
                >
                  {item.icon}
                </motion.a>
              ))}
            </motion.div>

            <motion.div
              className=" right-20 z-50 flex items-center gap-2 mt-2 "
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <span className="text-white/60 text-md">Views</span>

              {views === null ? (
                <motion.div
                  className="w-4 h-4 border-2 border-transparent border-t-orange-500 rounded-full animate-spin"
                  initial={{ rotate: 0 }}
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1 }}
                ></motion.div>
              ) : (
                <motion.span
                  className="text-white font-semibold bg-orange-500/20 px-3 py-1 rounded-lg text-sm border border-orange-500/20"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.2, type: "spring", stiffness: 200 }}
                >
                  {rounded}
                </motion.span>
              )}
            </motion.div>

            {/* Made with Love */}
            <motion.p
              className="text-white/60 text-md "
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              viewport={{ once: true }}
            >
              Made with ❤️ by Jenil
            </motion.p>

            {/* Copyright */}
            <motion.p
              className="text-white/60 text-md"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              viewport={{ once: true }}
            >
              &copy; 2026 Jenil. All rights reserved.
            </motion.p>
          </div>
        </div>
      </motion.footer>
    </>
  );
};

export default Footer;
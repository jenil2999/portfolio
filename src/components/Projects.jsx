import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { Link } from "react-router-dom";
import { RiArrowRightUpLine } from "react-icons/ri";

import ShinyText from "./ShinyText/ShinyText";
import { supabase } from "../supabase";

const CustomCursor = ({ isHovered }) => {
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springConfig = { damping: 25, stiffness: 250 };
  const cursorX = mouseX;
  const cursorY = mouseY;

  useEffect(() => {
    if (isHovered) {
      document.body.classList.add('custom-cursor-active');
    } else {
      document.body.classList.remove('custom-cursor-active');
    }
    return () => document.body.classList.remove('custom-cursor-active');
  }, [isHovered]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100]">
      <AnimatePresence mode="wait">
        {isHovered && (
          <motion.div
            style={{
              left: cursorX,
              top: cursorY,
              x: "-50%",
              y: "-50%",
              position: "fixed"
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="flex items-center justify-center p-2 will-change-transform"
          >
            <div className="flex gap-1 text-3xl filter drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]">
              <span>👀</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const renderFormattedText = (text) => {
  if (!text || typeof text !== 'string') return text;

  // Split by bold (**text**) and italic (*text*) patterns
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);

  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={i} className="italic text-white/90">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
};

const ProjectBar = ({ project, index, onHover }) => {
  const [isHovered, setIsHovered] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      viewport={{ once: true }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        setIsHovered(true);
        onHover(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        onHover(false);
      }}
      className="group relative border-b border-white/10 py-8 first:border-t hover:bg-white/[0.01] transition-colors duration-500 cursor-none"
    >
      <Link to={`/project/${project.id}`} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 px-4">
        {/* Project Info */}
        <div className="flex items-center gap-6 md:gap-12 z-10 w-full md:w-auto">
          <span className="text-orange-500/40 font-mono text-sm md:text-base">
            0{index + 1}
          </span>
          <div className="flex flex-col">
            <h3 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white group-hover:text-orange-500 transition-colors duration-300">
              {project.title}
            </h3>
            <div className="flex items-center gap-3 mt-2">
              <span className="px-2 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-[10px] font-bold text-orange-400 uppercase tracking-widest">
                {project.category || "Project"}
              </span>
              <div className="hidden md:flex gap-2">
                {project.tech?.slice(0, 3).map((t, i) => (
                  <span key={i} className="text-[10px] text-white/30 uppercase tracking-wider">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-4 z-10 self-end md:self-auto">
          <span className="hidden md:block text-white/20 text-xs font-bold uppercase tracking-[0.2em] group-hover:text-white group-hover:tracking-[0.3em] transition-all duration-500">
            View Case Study
          </span>
          <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-orange-500 group-hover:border-orange-500 transition-all duration-500">
            <RiArrowRightUpLine className="text-xl text-white group-hover:scale-110 transition-transform" />
          </div>
        </div>
      </Link>

      {/* Floating Image Preview */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
            animate={{ opacity: 1, scale: 1, rotate: 2 }}
            exit={{ opacity: 0, scale: 0.8, rotate: -5 }}
            style={{
              position: "fixed",
              left: "50%",
              top: "50%",
              x: mouseX,
              y: mouseY,
              pointerEvents: "none",
            }}
            className="hidden lg:block z-[40] w-80 aspect-[16/10] overflow-hidden rounded-xl shadow-2xl border-2 border-orange-500/20"
          >
            <div className="absolute inset-0 bg-orange-500/10 mix-blend-overlay" />
            <img
              src={project.cover_image || project.images?.[0]}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/0 to-orange-500/0 group-hover:from-orange-500/[0.02] group-hover:via-orange-500/[0.01] transition-all duration-500" />
    </motion.div>
  );
};

const Projects = () => {
  const [showAll, setShowAll] = useState(false);
  const [dynamicProjects, setDynamicProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isHoveringCard, setIsHoveringCard] = useState(false);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .order('order_index', { ascending: true });

        if (data) {
          setDynamicProjects(data);
        } else if (error) {
          console.error("Supabase error fetching projects:", error);
        }
      } catch (error) {
        console.error("Error fetching projects: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const allProjects = [...dynamicProjects].filter(p => p.enabled !== false);
  const visibleProjects = showAll ? allProjects : allProjects.slice(0, 6);

  return (
    <section id="projects" className="relative pb-10 overflow-hidden">
      <CustomCursor isHovered={isHoveringCard} />

      <div className="max-w-8xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true, amount: 0.3 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Featured Projects
          </h2>
          <div className="w-24 h-1 bg-orange-500 rounded-full mx-auto"></div>
          <p className="text-white/60 text-lg mt-3">
            A showcase of my recent work and creative marketing strategies.
          </p>
        </motion.div>


        <div className="flex flex-col min-h-[400px]">
          {loading ? (
            <>
              {[...Array(4)].map((_, i) => (
                <div key={i} className="py-12 border-b border-white/10 animate-pulse flex justify-between items-center">
                  <div className="flex items-center gap-12">
                    <div className="w-8 h-4 bg-white/5 rounded" />
                    <div className="space-y-3">
                      <div className="h-10 bg-white/10 rounded w-64" />
                      <div className="h-4 bg-white/5 rounded w-32" />
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-white/5" />
                </div>
              ))}
            </>
          ) : (
            visibleProjects.map((project, index) => (
              <ProjectBar
                key={project.id}
                project={project}
                index={index}
                onHover={setIsHoveringCard}
              />
            ))
          )}
        </div>

        <AnimatePresence>
          {!showAll && allProjects.length > 6 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.4 } }}
              className="flex justify-center mt-14"
            >
              <button
                onClick={() => setShowAll(true)}
                className="px-8 py-3 rounded-lg border-2 border-orange-500/30 text-gray-300 font-semibold text-sm sm:text-base transition-all duration-300 hover:scale-105 hover:border-orange-500 hover:text-white hover:bg-orange-500/10 hover:shadow-[0_0_15px_rgba(249,115,22,0.2)] flex items-center gap-2 cursor-pointer group"
              >
                View More Projects
                <svg
                  className="w-4 h-4 transform group-hover:translate-y-1 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default Projects;

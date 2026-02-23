import React from "react";
import { motion } from "framer-motion";
import {
  SiCanva,
  SiInstagram,
  SiFacebook,
  SiGoogleads,
  SiLinkedin,
  SiGoogle,
  SiAdobephotoshop,
} from "react-icons/si";
import {
  FaFileWord,
  FaFileExcel,
  FaFilePowerpoint
} from "react-icons/fa";
import { RiMailLine, RiQuillPenLine, RiFocus2Line, RiBarChartGroupedLine, RiLightbulbLine, RiBriefcaseLine } from "react-icons/ri";

const skills = [
  { name: "Canva", icon: SiCanva, color: "#00C4CC", category: "Design" },
  { name: "MS Word", icon: FaFileWord, color: "#2B579A", category: "Docs" },
  { name: "Excel", icon: FaFileExcel, color: "#217346", category: "Data" },
  { name: "PowerPoint", icon: FaFilePowerpoint, color: "#D24726", category: "Docs" },
  { name: "Instagram", icon: SiInstagram, color: "#E4405F", category: "Social" },
  { name: "Meta Ads", icon: SiFacebook, color: "#1877F2", category: "Paid" },
  { name: "Google Ads", icon: SiGoogleads, color: "#4285F4", category: "Paid" },
  { name: "LinkedIn", icon: SiLinkedin, color: "#0A66C2", category: "Social" },
  { name: "Email Marketing", icon: RiMailLine, color: "#EA4335", category: "Growth" },
  { name: "Content Writing", icon: RiQuillPenLine, color: "#ffffff", category: "Creative" },
];

const About = () => {
  return (
    <section id="about" className="relative min-h-screen overflow-hidden bg-[#0d0d0d]">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            About Me
          </h2>
          <div className="w-24 h-1 bg-orange-500 rounded-full mx-auto"></div>
          <p className="text-white/40 max-w-2xl mx-auto text-lg mt-6 leading-relaxed">
            I craft digital experiences that blend <span className="text-white">creative storytelling</span> with <span className="text-white">data-backed strategies</span> to scale brands.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Left Column: Story & Education */}
          <div className="lg:col-span-5 space-y-12">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4 text-orange-500">
                <RiLightbulbLine size={24} />
                <h3 className="text-xl font-bold uppercase tracking-widest">My Story</h3>
              </div>
              <p className="text-white/60 text-lg leading-relaxed">
                As a Digital Marketer, I don't just "run ads"—I build <span className="text-white font-medium">brand identities</span>.
                My approach combines the precision of high-end design with the analytical rigor needed to drive real business results.
              </p>
              <p className="text-white/60 text-lg leading-relaxed">
                Whether it's orchestrating a multi-channel campaign or crafting a single piece of viral content, my focus is always on
                <span className="text-orange-400"> authenticity</span> and <span className="text-orange-400">engagement</span>.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4 text-orange-500">
                <RiBriefcaseLine size={24} />
                <h3 className="text-xl font-bold uppercase tracking-widest">Experience</h3>
              </div>
              <div className="space-y-6 border-l-2 border-orange-500/20 pl-6">
                <div>
                  <h4 className="text-white font-bold text-lg">Canva Designer</h4>
                  <p className="text-white/40 text-sm mt-1 uppercase tracking-wider">GlobalHseAssociates</p>
                  <p className="text-orange-500/60 text-[10px] font-black uppercase tracking-widest mt-1">Jan - Feb 2026</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4 text-orange-500">
                <RiFocus2Line size={24} />
                <h3 className="text-xl font-bold uppercase tracking-widest">Education</h3>
              </div>
              <div className="space-y-6 border-l-2 border-orange-500/20 pl-6">
                <div>
                  <h4 className="text-white font-bold text-lg">Bachelors of Commerce</h4>
                  <p className="text-white/40 text-[10px] sm:text-xs mt-1 uppercase tracking-widest font-medium">The Maharaja Sayajirao University of Baroda</p>
                  <p className="text-orange-500/60 text-[10px] font-black uppercase tracking-widest mt-1">Graduating April 2026</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Premium Skills Grid */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-3 gap-4 py-4"
            >
              <div className="col-span-2 p-8 rounded-3xl bg-white/[0.03] border border-white/10 flex flex-col justify-between group hover:bg-orange-500/10 hover:border-orange-500/30 transition-all duration-500">
                <div className="flex justify-between items-start">
                  <div className="p-3 rounded-2xl bg-orange-500/10 text-orange-500">
                    <RiBarChartGroupedLine size={32} />
                  </div>
                  <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em]">Excellence</span>
                </div>
                <div className="mt-12">
                  <h3 className="text-3xl font-bold text-white mb-2">Strategic Growth</h3>
                  <p className="text-white/40 text-sm">Orchestrating complex digital lifecycles and brand positioning.</p>
                </div>
              </div>

              {skills.map((skill, index) => (
                <motion.div
                  key={index}
                  whileHover={{ y: -5 }}
                  className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 flex flex-col gap-4 hover:bg-white/[0.05] hover:border-white/20 transition-all group"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ backgroundColor: `${skill.color}15`, color: skill.color }}
                  >
                    <skill.icon size={24} />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-sm tracking-tight">{skill.name}</h4>
                    <p className="text-[9px] text-white/30 uppercase tracking-widest mt-1 font-black">{skill.category}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Background Decor */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-orange-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-orange-500/10 blur-[150px] rounded-full pointer-events-none" />
    </section>
  );
};

export default About;

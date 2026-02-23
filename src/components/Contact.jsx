import React from "react";
import { RiMailLine, RiLinkedinLine } from "react-icons/ri";
import { motion } from "framer-motion";

const Contact = () => {
  return (
    <section id="contact" className="relative overflow-hidden">
      {/* Background & Ambient Animation */}
      <div className="max-w-4xl mx-auto px-6 text-center">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true, amount: 0.3 }}
          className="mb-10"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Let's Work Together
          </h2>
          <div className="w-24 h-1 bg-orange-500 rounded-full mx-auto"></div>

          <p className="text-white/60 text-lg leading-relaxed mt-3">
            Have a marketing goal? Let’s discuss how we can grow your brand together.
          </p>
        </motion.div>

        {/* Contact Card */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true, amount: 0.3 }}
          className="p-8 rounded-lg border border-white/10 shadow-lg max-w-2xl mx-auto hover:shadow-2xl transition duration-500 bg-[#1d1e1e] hover:bg-white/[0.02]"
        >
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h3 className="text-2xl font-bold text-white mb-2">Get In Touch</h3>
            <p className="text-white/70">Ready to boost your digital presence?</p>
          </motion.div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
            {[
              {
                href: "mailto:hinglajiajenil@gmail.com",
                label: "Send Email",
                icon: <RiMailLine className="text-xl" />,
                style:
                  "group px-8 py-3 bg-orange-500 text-white rounded-lg font-bold text-sm sm:text-base shadow-[0_0_20px_rgba(249,115,22,0.2)] transition-all duration-300 hover:scale-[1.05] hover:shadow-[0_0_30px_rgba(249,115,22,0.4)] hover:bg-orange-600 flex items-center justify-center gap-2",
              },
              {
                href: "https://www.linkedin.com/in/jenil-hinglajia-7ba073278/",
                label: "LinkedIn",
                icon: <RiLinkedinLine className="text-xl" />,
                style:
                  "px-8 py-3 border-2 border-orange-500/30 text-gray-300 rounded-lg font-semibold text-sm sm:text-base transition-all duration-300 hover:scale-[1.05] hover:border-orange-500 hover:text-white hover:bg-orange-500/10 hover:shadow-[0_0_15px_rgba(249,115,22,0.1)] flex items-center justify-center gap-2",
                target: "_blank",
                rel: "noopener noreferrer",
              },
            ].map((btn, index) => (
              <motion.a
                key={btn.label}
                href={btn.href}
                target={btn.target || "_self"}
                rel={btn.rel || ""}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                className={`${btn.style?.replace('hover:scale-[1.03]', '')}`} // Remove CSS scale to avoid conflict
                transition={{
                  delay: 0.3 + index * 0.15,
                  duration: 0.6,
                  ease: "easeOut",
                }}
                viewport={{ once: true }}
              >
                {btn.icon}
                {btn.label}
              </motion.a>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mt-6"
          >
            <a href="mailto:hinglajiajenil@gmail.com" className="text-white/60 text-sm hover:text-orange-500 transition-colors duration-300">
              hinglajiajenil@gmail.com
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;

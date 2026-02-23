import React from 'react';
import Hero from '../components/Hero';
import Projects from '../components/Projects';
import Separator from '../components/Seperator';
import About from '../components/About';
import Contact from '../components/Contact';

const Home = () => {
    return (
        <>
            {/* Hero Section */}
            <section id="hero" className="scroll-mt-[100px]">
                <Hero />
            </section>

            <Separator />

            {/* Projects Section */}
            <section id="projects" className="scroll-mt-[100px]">
                <Projects />
            </section>

            <Separator />

            {/* About Section */}
            <section id="about" className="scroll-mt-[100px]">
                <About />
            </section>

            <Separator />

            {/* Contact Section */}
            <section id="contact" className="scroll-mt-[100px]">
                <Contact />
            </section>
        </>
    );
};

export default Home;

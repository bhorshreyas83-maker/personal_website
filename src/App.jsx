import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { HashRouter as Router } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import TechMarquee from './components/TechMarquee/TechMarquee';
import About from './components/About/About';
import Education from './components/Education/Education';
import Skills from './components/Skills/Skills';
import Services from './components/Services/Services';
import Experience from './components/Experience/Experience';
import Projects from './components/Projects/Projects';
import Achievements from './components/Achievements/Achievements';
import Contact from './components/Contact/Contact';
import DeveloperCTA from './components/DeveloperCTA/DeveloperCTA';
import Footer from './components/Footer/Footer';
import FloatingIcons from './components/FloatingIcons/FloatingIcons';
import ParticlesBackground from './components/ParticlesBackground/ParticlesBackground';
import CustomCursor from './components/CustomCursor/CustomCursor';
import styles from './App.module.css';

export default function App() {
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleMouseMove = (e) => {
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <Router>
      <div className={styles.appWrapper}>
        {/* Top scroll progress indicator */}
        <motion.div className={styles.scrollProgressBar} style={{ scaleX }} />

        {/* Animated Circular Scroll Cursor */}
        <CustomCursor autoScrollEnabled={autoScrollEnabled} />

        {/* Mouse spotlight overlay layer */}
        <div className={styles.mouseSpotlight} aria-hidden="true"></div>

        {/* Interactive canvas particle background and subtle ambient layers */}
        <ParticlesBackground />

        <div className={styles.gridOverlay} aria-hidden="true"></div>
        <div className={`${styles.glowOrb} ${styles.glowOrb1}`} aria-hidden="true"></div>
        <div className={`${styles.glowOrb} ${styles.glowOrb2}`} aria-hidden="true"></div>
        <div className={`${styles.glowOrb} ${styles.glowOrb3}`} aria-hidden="true"></div>

        <Navbar />

        <main style={{ position: 'relative', zIndex: 2 }}>
          <Hero />
          <TechMarquee />
          <About />
          <Skills />
          <Services />
          <Projects />
          <Education />
          <Experience />
          <Achievements />
          <Contact />
          <DeveloperCTA />
        </main>

        <Footer />
        <FloatingIcons
          autoScrollEnabled={autoScrollEnabled}
          onToggleAutoScroll={() => setAutoScrollEnabled((prev) => !prev)}
        />
      </div>
    </Router>
  );
}

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiArrowRight, FiArrowDown } from 'react-icons/fi';
import { FaGithub, FaLinkedin, FaInstagram } from 'react-icons/fa';
import TypedText from '../TypedText/TypedText';
import { profile } from '../../data/profile';
import { socialLinks } from '../../data/socialLinks';
import { getBlankGmailComposeUrl } from '../../utils/contactService';
import profileImg1 from '../../assets/profile.jpg';
import profileImg2 from '../../assets/profile-2.jpg';
import styles from './Hero.module.css';

const profilePhotos = [
  { src: profileImg1, alt: 'Shreyas Suresh Bhor - Portrait 1' },
  { src: profileImg2, alt: 'Shreyas Suresh Bhor - Portrait 2' },
];

export default function Hero() {
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActivePhoto((prev) => (prev + 1) % profilePhotos.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 26 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 100, damping: 16 },
    },
  };

  const imageVariants = {
    hidden: { opacity: 0, scale: 0.88 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { type: 'spring', stiffness: 80, damping: 16, delay: 0.35 },
    },
  };

  const scrollToSection = (e, targetId) => {
    e.preventDefault();
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', `#${targetId}`);
    }
  };

  return (
    <section id="home" className={styles.heroSection}>
      <div className="container">
        <motion.div
          className={styles.heroContainer}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Left Content */}
          <div className={styles.heroContent}>
            <motion.div className={styles.statusBadge} variants={itemVariants}>
              <span className={styles.statusDot} aria-hidden="true"></span>
              <span>{profile.availability}</span>
            </motion.div>

            <motion.p className={styles.greeting} variants={itemVariants}>
              Hello, I&apos;m
            </motion.p>

            <motion.h1 className={styles.name} variants={itemVariants}>
              <span className="gradient-text">{profile.fullName}</span>
            </motion.h1>

            <motion.div className={styles.tagline} variants={itemVariants}>
              <TypedText strings={profile.typingStrings} />
            </motion.div>

            <motion.p className={styles.intro} variants={itemVariants}>
              {profile.heroIntro}
            </motion.p>

            <motion.div className={styles.ctaButtons} variants={itemVariants}>
              <a
                href="#projects"
                onClick={(e) => scrollToSection(e, 'projects')}
                className="btn btn-primary"
              >
                View Projects <FiArrowRight />
              </a>
              <a
                href="#contact"
                onClick={(e) => scrollToSection(e, 'contact')}
                className="btn btn-secondary"
              >
                Contact Me <FiMail />
              </a>
            </motion.div>

            {/* Quick Socials */}
            <motion.div className={styles.heroBottomRow} variants={itemVariants}>
              <div className={styles.socialRow} aria-label="Social media profiles">
                <a
                  href={socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialIcon}
                  aria-label="GitHub"
                  title="GitHub"
                >
                  <FaGithub />
                </a>
                <a
                  href={socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialIcon}
                  aria-label="LinkedIn"
                  title="LinkedIn"
                >
                  <FaLinkedin />
                </a>
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialIcon}
                  aria-label="Instagram"
                  title="Instagram"
                >
                  <FaInstagram />
                </a>
                <a
                  href={getBlankGmailComposeUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialIcon}
                  aria-label="Email via Gmail"
                  title={`Email ${socialLinks.email}`}
                >
                  <FiMail />
                </a>
              </div>

              <div className={styles.metricsStrip}>
                {profile.heroHighlights.map((item) => (
                  <div key={item.label} className={styles.metricItem}>
                    <span className={styles.metricValue}>{item.value}</span>
                    <span className={styles.metricLabel}>{item.label}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Portrait Visual */}
          <motion.div className={styles.heroImageWrapper} variants={imageVariants}>
            <div className={styles.imageAura} aria-hidden="true"></div>
            <div className={`${styles.ring} ${styles.ring1}`} aria-hidden="true"></div>
            <div className={`${styles.ring} ${styles.ring2}`} aria-hidden="true"></div>

            <div
              className={styles.imageFrame}
              onClick={() => setActivePhoto((prev) => (prev + 1) % profilePhotos.length)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActivePhoto((prev) => (prev + 1) % profilePhotos.length);
                }
              }}
              title="Click to switch photo"
              aria-label="Switch profile photo"
            >
              <div className={styles.imageFrameInner}>
                <AnimatePresence mode="sync">
                  <motion.img
                    key={activePhoto}
                    src={profilePhotos[activePhoto].src}
                    alt={profilePhotos[activePhoto].alt}
                    className={styles.profileImage}
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.85, ease: 'easeInOut' }}
                    loading="eager"
                    decoding="async"
                  />
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Scroll down hint */}
        <motion.a
          href="#about"
          onClick={(e) => scrollToSection(e, 'about')}
          className={styles.scrollCue}
          aria-label="Scroll to About section"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          <span>Scroll to explore</span>
          <FiArrowDown className={styles.scrollArrow} />
        </motion.a>
      </div>
    </section>
  );
}

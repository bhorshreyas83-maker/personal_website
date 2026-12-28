import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowUp, FiMousePointer } from 'react-icons/fi';
import { getWhatsAppLink } from '../../data/socialLinks';
import styles from './FloatingIcons.module.css';

export default function FloatingIcons({
  autoScrollEnabled = true,
  onToggleAutoScroll,
}) {
  const [showTop, setShowTop] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setShowTop(scrollTop > 360);
      setProgress(docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className={styles.floatingContainer} data-no-autoscroll="true">
      {onToggleAutoScroll && (
        <button
          type="button"
          onClick={onToggleAutoScroll}
          className={`${styles.autoScrollToggle} ${
            autoScrollEnabled ? styles.autoScrollActive : ''
          }`}
          aria-pressed={autoScrollEnabled}
          aria-label={`Mouse auto-scroll ${autoScrollEnabled ? 'enabled' : 'disabled'}`}
          title={`Mouse Auto-Scroll: ${autoScrollEnabled ? 'ON' : 'OFF'} (click to toggle)`}
        >
          <FiMousePointer />
          <span className={styles.toggleDot} aria-hidden="true"></span>
        </button>
      )}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            onClick={scrollToTop}
            className={styles.backToTop}
            aria-label="Back to top"
            title="Back to top"
            initial={{ opacity: 0, scale: 0.7, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 12 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          >
            <svg
              className={styles.progressRing}
              width="52"
              height="52"
              viewBox="0 0 52 52"
              aria-hidden="true"
            >
              <circle
                cx="26"
                cy="26"
                r={radius}
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="3"
                fill="none"
              />
              <circle
                cx="26"
                cy="26"
                r={radius}
                stroke="url(#backToTopGrad)"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
              <defs>
                <linearGradient id="backToTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            <FiArrowUp className={styles.topIcon} />
          </motion.button>
        )}
      </AnimatePresence>

      <motion.a
        href={getWhatsAppLink()}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.whatsappFloat}
        aria-label="Contact Shreyas on WhatsApp"
        title="Chat on WhatsApp"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', delay: 0.8 }}
      >
        <FaWhatsapp />
        <span className={styles.pulseRing} aria-hidden="true"></span>
        <span className={`${styles.pulseRing} ${styles.pulseRingDelay}`} aria-hidden="true"></span>
      </motion.a>
    </div>
  );
}

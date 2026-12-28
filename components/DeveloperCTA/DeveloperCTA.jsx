import React from 'react';
import { motion } from 'framer-motion';
import { FaWhatsapp, FaGithub } from 'react-icons/fa';
import { FiArrowUpRight, FiMail } from 'react-icons/fi';
import { socialLinks, getWhatsAppLink } from '../../data/socialLinks';
import { getBlankGmailComposeUrl } from '../../utils/contactService';
import styles from './DeveloperCTA.module.css';

export default function DeveloperCTA() {
  return (
    <section className={styles.ctaSection}>
      <div className="container">
        <motion.div
          className={styles.ctaBanner}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ type: 'spring', stiffness: 60, damping: 16 }}
        >
          <div className={styles.glowOne} aria-hidden="true"></div>
          <div className={styles.glowTwo} aria-hidden="true"></div>

          <div className={styles.content}>
            <span className={styles.badge}>
              <span className={styles.pulseDot} aria-hidden="true"></span>
              Open to Internships &amp; App Projects
            </span>

            <h2 className={styles.headline}>
              Let&apos;s Turn Your Idea Into a{' '}
              <span className="gradient-text">Real App</span>
            </h2>

            <p className={styles.subtext}>
              Looking for a dedicated Flutter Developer for your next mobile app or web project? Reach out directly and let&apos;s build something impactful together.
            </p>

            <div className={styles.actions}>
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <FaWhatsapp /> Chat on WhatsApp
              </a>
              <a
                href={getBlankGmailComposeUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <FiMail /> Send Email
              </a>
              <a
                href={socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.githubLink}
              >
                <FaGithub /> Explore GitHub <FiArrowUpRight />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

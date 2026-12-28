import React from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiCpu, FiUsers, FiLayers } from 'react-icons/fi';
import { profile } from '../../data/profile';
import styles from './Experience.module.css';

const iconMap = {
  cpu: FiCpu,
  trending: FiTrendingUp,
  users: FiUsers,
  layers: FiLayers,
};

export default function Experience() {
  const { experience } = profile;

  return (
    <section id="experience" className={styles.experienceSection}>
      <div className="container">
        <div className={styles.titleWrapper}>
          <span className="section-eyebrow">// Practical Exposure</span>
          <h2 className={styles.title}>
            Professional <span className="gradient-text">Experience</span>
          </h2>
          <p className={styles.subtitle}>
            Bridging academic learning with real-world software engineering practices and team workflows.
          </p>
        </div>

        <div className={styles.experienceContainer}>
          <motion.div
            className={`${styles.experienceCard} glass-card`}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 60, damping: 16 }}
          >
            <div className={styles.cardHeader}>
              <div>
                <h3 className={styles.roleTitle}>{experience.role}</h3>
                <span className={styles.company}>{experience.company}</span>
              </div>
              <span className={styles.period}>{experience.period}</span>
            </div>

            <p className={styles.introText}>{experience.description}</p>

            <div className={styles.highlightsList}>
              {experience.highlights.map((highlight) => {
                const IconComponent = iconMap[highlight.icon] || FiCpu;
                return (
                  <div key={highlight.id} className={styles.highlightItem}>
                    <div className={styles.iconWrapper}>
                      <IconComponent />
                    </div>
                    <div>
                      <h4 className={styles.highlightTitle}>{highlight.title}</h4>
                      <p className={styles.highlightDesc}>{highlight.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

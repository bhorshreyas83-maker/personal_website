import React from 'react';
import { motion } from 'framer-motion';
import { FiTarget, FiCheckCircle, FiTrendingUp } from 'react-icons/fi';
import { profile } from '../../data/profile';
import styles from './About.module.css';

export default function About() {
  const scrollTransition = { type: 'spring', stiffness: 60, damping: 16 };

  return (
    <section id="about" className={styles.aboutSection}>
      <div className="container">
        <div className={styles.titleWrapper}>
          <span className="section-eyebrow">// {profile.about.eyebrow}</span>
          <h2 className={styles.title}>
            {profile.about.titleLead} <span className="gradient-text">{profile.about.titleAccent}</span>
          </h2>
          <p className={styles.subtitle}>{profile.about.subtitle}</p>
        </div>

        <div className={styles.aboutGrid}>
          {/* Left Column */}
          <motion.div
            className={styles.aboutInfo}
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={scrollTransition}
          >
            <h3 className={styles.highlightText}>{profile.about.highlight}</h3>
            {profile.about.paragraphs.map((paragraph, idx) => (
              <p key={idx} className={styles.description}>
                {paragraph}
              </p>
            ))}

            <div className={styles.statsGrid}>
              {profile.about.stats.map((stat) => (
                <div key={stat.label} className={`${styles.statCard} glass-card`}>
                  <div className={`${styles.statNumber} gradient-text`}>{stat.value}</div>
                  <div className={styles.statLabel}>{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column */}
          <motion.div
            className={styles.aboutDetails}
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={scrollTransition}
          >
            <div className={`${styles.goalsCard} glass-card`}>
              <h3 className={styles.cardTitle}>
                <FiTarget className={styles.cardTitleIcon} /> Career Objectives
              </h3>
              <ul className={styles.goalsList}>
                {profile.about.objectives.map((goal, idx) => (
                  <li key={idx}>
                    <FiCheckCircle className={styles.goalIcon} />
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={`${styles.goalsCard} glass-card`}>
              <h3 className={styles.cardTitle}>
                <FiTrendingUp className={styles.cardTitleIcon} /> Growth Journey
              </h3>
              <div className={styles.timeline}>
                {profile.about.growthTimeline.map((item) => (
                  <div key={item.title} className={styles.timelineItem}>
                    <span className={styles.timelineDot} aria-hidden="true"></span>
                    <div className={styles.timelinePeriod}>{item.period}</div>
                    <h4 className={styles.timelineTitle}>{item.title}</h4>
                    <p className={styles.timelineDesc}>{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

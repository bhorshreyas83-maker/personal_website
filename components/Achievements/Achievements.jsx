import React from 'react';
import { motion } from 'framer-motion';
import { FiAward, FiCheck, FiTarget } from 'react-icons/fi';
import { profile } from '../../data/profile';
import styles from './Achievements.module.css';

export default function Achievements() {
  const scrollTransition = { type: 'spring', stiffness: 60, damping: 16 };

  return (
    <section id="achievements" className={styles.achievementsSection}>
      <div className="container">
        <div className={styles.titleWrapper}>
          <span className="section-eyebrow">// Roadmap</span>
          <h2 className={styles.title}>
            Milestones &amp; <span className="gradient-text">Goals</span>
          </h2>
          <p className={styles.subtitle}>
            Key achievements so far and what I am actively working toward next.
          </p>
        </div>

        <div className={styles.achievementsGrid}>
          <motion.div
            className={`${styles.card} glass-card`}
            initial={{ opacity: 0, x: -36 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={scrollTransition}
          >
            <h3 className={styles.cardTitle}>
              <FiAward className={styles.titleIcon} /> Learning Milestones
            </h3>

            <div className={styles.list}>
              {profile.achievements.map((item) => (
                <div key={item.id} className={styles.listItem}>
                  <span className={styles.bullet}>{item.id}</span>
                  <div className={styles.itemContent}>
                    <h4 className={styles.itemHeading}>{item.title}</h4>
                    <p className={styles.itemDesc}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            className={`${styles.card} glass-card`}
            initial={{ opacity: 0, x: 36 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={scrollTransition}
          >
            <h3 className={styles.cardTitle}>
              <FiTarget className={styles.titleIcon} /> Upcoming Goals
            </h3>

            <div className={styles.goalsList}>
              {profile.futureGoals.map((goal, idx) => (
                <div key={idx} className={styles.goalCard}>
                  <FiCheck className={styles.goalIcon} />
                  <span className={styles.goalText}>{goal}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

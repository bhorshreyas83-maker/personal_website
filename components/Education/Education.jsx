import React from 'react';
import { motion } from 'framer-motion';
import { FiAward, FiBookOpen } from 'react-icons/fi';
import { profile } from '../../data/profile';
import styles from './Education.module.css';

export default function Education() {
  return (
    <section id="education" className={styles.educationSection}>
      <div className="container">
        <div className={styles.titleWrapper}>
          <span className="section-eyebrow">// Academic Background</span>
          <h2 className={styles.title}>
            Education <span className="gradient-text">Timeline</span>
          </h2>
          <p className={styles.subtitle}>
            My educational journey and core computing coursework building toward software development.
          </p>
        </div>

        <div className={styles.timelineContainer}>
          <div className={styles.timelineLine} aria-hidden="true"></div>

          {profile.education.map((edu, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <div key={edu.id} className={styles.timelineItem}>
                <div className={styles.timelineNode} aria-hidden="true"></div>

                <div className={isEven ? styles.timelineContentLeft : styles.timelineContentRight}>
                  <motion.div
                    className={`${styles.timelineCard} glass-card`}
                    initial={{ opacity: 0, x: isEven ? -40 : 40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ type: 'spring', stiffness: 60, damping: 16 }}
                    whileHover={{ y: -5 }}
                  >
                    <div className={styles.cardTopRow}>
                      <span className={styles.timelineYear}>{edu.year}</span>
                      <span
                        className={`${styles.statusPill} ${
                          edu.status === 'Pursuing' ? styles.statusActive : ''
                        }`}
                      >
                        <FiBookOpen /> {edu.status}
                      </span>
                    </div>
                    <h3 className={styles.timelineDegree}>{edu.degree}</h3>
                    <h4 className={styles.timelineInstitution}>{edu.institution}</h4>
                    <div className={styles.timelineScore}>
                      <FiAward /> {edu.score}
                    </div>
                    <p className={styles.timelineText}>{edu.text}</p>
                  </motion.div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

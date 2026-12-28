import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { skills, skillCategories } from '../../data/skills';
import styles from './Skills.module.css';

export default function Skills() {
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredSkills =
    activeCategory === 'All'
      ? skills
      : skills.filter((skill) => skill.category === activeCategory);

  return (
    <section id="skills" className={styles.skillsSection}>
      <div className="container">
        <div className={styles.titleWrapper}>
          <span className="section-eyebrow">// Technical Stack</span>
          <h2 className={styles.title}>
            My <span className="gradient-text">Skills</span>
          </h2>
          <p className={styles.subtitle}>
            Technologies, languages, and tools I use to craft mobile apps and responsive web experiences.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className={styles.filterBar} role="tablist" aria-label="Filter skills by category">
          {skillCategories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={isActive}
                className={`${styles.filterBtn} ${isActive ? styles.filterBtnActive : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                {isActive && (
                  <motion.span
                    layoutId="skillsActivePill"
                    className={styles.activePillBg}
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  />
                )}
                <span className={styles.filterLabel}>{category}</span>
              </button>
            );
          })}
        </div>

        {/* Skills Cards Grid */}
        <motion.div className={styles.skillsGrid} layout>
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill, idx) => {
              const IconComponent = skill.icon;
              return (
                <motion.div
                  key={skill.name}
                  className={`${styles.skillCard} glass-card`}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.32, delay: Math.min(idx * 0.03, 0.24) }}
                  whileHover={{ y: -6 }}
                >
                  <div className={styles.cardHeader}>
                    <div
                      className={styles.iconWrapper}
                      style={{
                        color: skill.color,
                        boxShadow: `0 0 24px ${skill.color}22`,
                        borderColor: `${skill.color}38`,
                      }}
                    >
                      <IconComponent aria-hidden="true" />
                    </div>
                    <div className={styles.headerText}>
                      <h3 className={styles.skillName}>{skill.name}</h3>
                      <span className={styles.skillCategory}>{skill.category}</span>
                    </div>
                    <span className={styles.levelBadge}>{skill.level}</span>
                  </div>

                  <p className={styles.skillSummary}>{skill.summary}</p>

                  <div className={styles.progressContainer}>
                    <div className={styles.progressHeader}>
                      <span>Proficiency</span>
                      <span className={styles.percentageValue}>{skill.percentage}%</span>
                    </div>
                    <div
                      className={styles.progressBarTrack}
                      role="progressbar"
                      aria-valuenow={skill.percentage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${skill.name} proficiency`}
                    >
                      <motion.div
                        className={styles.progressBarFill}
                        style={{
                          background: `linear-gradient(90deg, ${skill.color} 0%, var(--accent-cyan) 100%)`,
                          boxShadow: `0 0 12px ${skill.color}66`,
                        }}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${skill.percentage}%` }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
                      />
                    </div>
                  </div>

                  <div
                    className={styles.cardGlowLine}
                    style={{
                      background: `linear-gradient(90deg, ${skill.color}, var(--accent-cyan))`,
                    }}
                    aria-hidden="true"
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

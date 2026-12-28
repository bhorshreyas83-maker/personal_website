import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiGithub, FiExternalLink, FiStar, FiArrowUpRight } from 'react-icons/fi';
import { SiFlutter } from 'react-icons/si';
import { projects, projectCategories } from '../../data/projects';
import { socialLinks } from '../../data/socialLinks';
import styles from './Projects.module.css';

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState('All');

  const filteredProjects =
    activeFilter === 'All'
      ? projects
      : projects.filter((project) => project.category === activeFilter);

  return (
    <section id="projects" className={styles.projectsSection}>
      <div className="container">
        <div className={styles.titleWrapper}>
          <span className="section-eyebrow">// Featured Work</span>
          <h2 className={styles.title}>
            My <span className="gradient-text">Projects</span>
          </h2>
          <p className={styles.subtitle}>
            A selection of apps, web interfaces, and full-stack builds showcasing my development skills.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className={styles.filterBar} role="tablist" aria-label="Filter projects by category">
          {projectCategories.map((category) => {
            const isActive = activeFilter === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={isActive}
                className={`${styles.filterBtn} ${isActive ? styles.filterBtnActive : ''}`}
                onClick={() => setActiveFilter(category)}
              >
                {category}
              </button>
            );
          })}
        </div>

        <motion.div className={styles.projectsGrid} layout>
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                className={`${styles.projectCard} glass-card`}
                layout
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                whileHover={{ y: -8 }}
              >
                <div className={styles.imageWrapper}>
                  <img
                    src={project.image}
                    alt={project.title}
                    className={styles.projectImage}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=900';
                    }}
                  />
                  <div className={styles.imageOverlay} aria-hidden="true"></div>
                  <div className={styles.badgesOverlay}>
                    {project.featured && (
                      <span className={styles.featuredBadge}>
                        <FiStar /> Featured
                      </span>
                    )}
                    <span className={styles.statusBadge}>{project.status}</span>
                  </div>
                </div>

                <div className={styles.cardContent}>
                  <div className={styles.tagsContainer}>
                    {project.tags.map((tag) => (
                      <span key={tag} className={styles.tag}>
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h3 className={styles.projectTitle}>{project.title}</h3>
                  <p className={styles.projectDesc}>{project.description}</p>

                  <div className={styles.actions}>
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.actionBtn}
                    >
                      <FiGithub className={styles.actionIcon} />
                      <span>{project.githubLabel || 'GitHub'}</span>
                    </a>
                    {project.demo && (
                      <a
                        href={project.demo}
                        target={project.demo.startsWith('#') ? undefined : '_blank'}
                        rel={project.demo.startsWith('#') ? undefined : 'noopener noreferrer'}
                        className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                      >
                        <FiExternalLink className={styles.actionIcon} />
                        <span>{project.demoLabel || 'Live Demo'}</span>
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>

          {/* Upcoming Flutter Projects CTA Card */}
          <motion.a
            href={socialLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.comingSoonCard} glass-card`}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            whileHover={{ y: -8 }}
          >
            <div className={styles.comingSoonIcon}>
              <SiFlutter />
            </div>
            <h3 className={styles.comingSoonTitle}>More Projects on GitHub</h3>
            <p className={styles.comingSoonDesc}>
              Explore source code, APK builds, and upcoming Flutter, Firebase, and React projects on my GitHub profile.
            </p>
            <span className={styles.comingSoonLink}>
              Explore GitHub <FiArrowUpRight />
            </span>
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}

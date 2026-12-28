import React from 'react';
import { motion } from 'framer-motion';
import { FiSmartphone, FiLayout, FiDatabase, FiCheck } from 'react-icons/fi';
import styles from './Services.module.css';

const services = [
  {
    id: 1,
    icon: FiSmartphone,
    accent: '#38bdf8',
    title: 'Flutter Mobile Apps',
    description:
      'Cross-platform Android and iOS apps built with Flutter & Dart featuring smooth animations, clean architecture, and ready-to-install APK builds.',
    points: ['Custom Material UI', 'Multi-screen Navigation', 'APK Build & Testing'],
  },
  {
    id: 2,
    icon: FiLayout,
    accent: '#8b5cf6',
    title: 'Responsive Web Design',
    description:
      'Modern, fast-loading websites crafted with HTML, CSS, Bootstrap, and JavaScript that look sharp on every mobile, tablet, and desktop screen.',
    points: ['Mobile-First Layouts', 'Dark Theme & Glass UI', 'Smooth Animations'],
  },
  {
    id: 3,
    icon: FiDatabase,
    accent: '#34d399',
    title: 'Firebase & Backend APIs',
    description:
      'Real-time cloud backends and secure API integrations powered by Firebase, Supabase, Node.js, and MySQL databases.',
    points: ['Auth & Realtime DB', 'Node.js REST APIs', 'MySQL & Supabase'],
  },
];

export default function Services() {
  return (
    <section id="services" className={styles.servicesSection}>
      <div className="container">
        <div className={styles.titleWrapper}>
          <span className="section-eyebrow">// What I Build</span>
          <h2 className={styles.title}>
            Areas of <span className="gradient-text">Focus</span>
          </h2>
          <p className={styles.subtitle}>
            From sleek mobile apps to responsive websites and cloud-connected backends.
          </p>
        </div>

        <div className={styles.servicesGrid}>
          {services.map((service, idx) => {
            const IconComponent = service.icon;
            return (
              <motion.article
                key={service.id}
                className={`${styles.serviceCard} glass-card`}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.36, delay: idx * 0.08 }}
                whileHover={{ y: -8 }}
              >
                <div
                  className={styles.topGlow}
                  style={{ background: `radial-gradient(circle, ${service.accent}2e 0%, transparent 70%)` }}
                  aria-hidden="true"
                ></div>

                <div
                  className={styles.iconBox}
                  style={{
                    color: service.accent,
                    borderColor: `${service.accent}44`,
                    background: `${service.accent}14`,
                  }}
                >
                  <IconComponent aria-hidden="true" />
                </div>

                <h3 className={styles.cardTitle}>{service.title}</h3>
                <p className={styles.cardDesc}>{service.description}</p>

                <ul className={styles.pointsList}>
                  {service.points.map((pt) => (
                    <li key={pt}>
                      <FiCheck style={{ color: service.accent }} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div
                  className={styles.bottomBar}
                  style={{ background: `linear-gradient(90deg, ${service.accent}, var(--accent-cyan))` }}
                  aria-hidden="true"
                ></div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

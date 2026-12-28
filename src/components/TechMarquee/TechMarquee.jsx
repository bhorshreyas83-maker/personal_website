import React from 'react';
import { skills } from '../../data/skills';
import styles from './TechMarquee.module.css';

export default function TechMarquee() {
  // Duplicate items for seamless infinite marquee loop
  const trackItems = [...skills, ...skills];

  return (
    <div className={styles.marqueeWrapper} aria-label="Technologies I work with">
      <div className={styles.fadeLeft} aria-hidden="true"></div>
      <div className={styles.fadeRight} aria-hidden="true"></div>

      <div className={styles.marqueeTrack}>
        {trackItems.map((skill, idx) => {
          const IconComponent = skill.icon;
          return (
            <div key={`${skill.name}-${idx}`} className={styles.marqueeItem}>
              <IconComponent
                className={styles.icon}
                style={{ color: skill.color }}
                aria-hidden="true"
              />
              <span className={styles.label}>{skill.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

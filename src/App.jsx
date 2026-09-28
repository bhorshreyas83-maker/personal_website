import React, { useEffect } from 'react';
import HighCapacitySystem from './components/HighCapacityForm/HighCapacitySystem';
import CustomCursor from './components/CustomCursor/CustomCursor';
import ParticlesBackground from './components/ParticlesBackground/ParticlesBackground';
import styles from './App.module.css';

export default function App() {
  useEffect(() => {
    const handleMouseMove = (e) => {
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className={styles.appWrapper} style={{ minHeight: '100vh', background: '#090d16' }}>
      {/* Animated Custom Cursor */}
      <CustomCursor />

      {/* Mouse spotlight overlay layer */}
      <div className={styles.mouseSpotlight}></div>

      {/* Particle Background */}
      <ParticlesBackground />

      <div className={styles.gridOverlay}></div>

      {/* High Capacity Form Processing Engine */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        <HighCapacitySystem />
      </div>
    </div>
  );
}

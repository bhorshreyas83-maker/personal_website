import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import styles from './CustomCursor.module.css';

export default function CustomCursor({ autoScrollEnabled = true }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [cursorText, setCursorText] = useState('');
  const [ripples, setRipples] = useState([]);

  const followerRef = useRef(null);
  const autoScrollRef = useRef(autoScrollEnabled);

  useEffect(() => {
    autoScrollRef.current = autoScrollEnabled;
    if (!autoScrollEnabled && followerRef.current) {
      followerRef.current.dataset.scrollDir = 'idle';
    }
  }, [autoScrollEnabled]);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  // Smooth spring physics for trailing circular cursor
  const followerSpring = { damping: 24, stiffness: 260, mass: 0.42 };
  const followerX = useSpring(cursorX, followerSpring);
  const followerY = useSpring(cursorY, followerSpring);

  useEffect(() => {
    if (
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = null;
    let lastTime = performance.now();
    let pointerY = null;
    let currentVelocity = 0;
    let isPointerInside = false;
    let isBlockedTarget = false;
    let prevPointerY = null;
    let lastDir = 'idle';
    let lastMoveTimestamp = 0;

    const DEAD_ZONE_TOP = 0.30; // top 30% scrolls up
    const DEAD_ZONE_BOTTOM = 0.70; // bottom 30% scrolls down
    const MAX_SPEED_PX_PER_SEC = 760;

    const updateScrollIndicator = (dir) => {
      if (followerRef.current && dir !== lastDir) {
        followerRef.current.dataset.scrollDir = dir;
        lastDir = dir;
      }
    };

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      let targetVelocity = 0;

      if (
        autoScrollRef.current &&
        isPointerInside &&
        !isBlockedTarget &&
        pointerY !== null
      ) {
        const vh = window.innerHeight || 1;
        const normY = pointerY / vh;
        const maxScroll =
          document.documentElement.scrollHeight - window.innerHeight;
        const canScrollUp = window.scrollY > 1;
        const canScrollDown = window.scrollY < maxScroll - 1;

        if (normY < DEAD_ZONE_TOP && canScrollUp) {
          // Quadratic easing from edge threshold to top
          const ratio = (DEAD_ZONE_TOP - normY) / DEAD_ZONE_TOP;
          targetVelocity = -Math.pow(ratio, 1.65) * MAX_SPEED_PX_PER_SEC;
        } else if (normY > DEAD_ZONE_BOTTOM && canScrollDown) {
          // Quadratic easing from threshold to bottom
          const ratio = (normY - DEAD_ZONE_BOTTOM) / (1 - DEAD_ZONE_BOTTOM);
          targetVelocity = Math.pow(ratio, 1.65) * MAX_SPEED_PX_PER_SEC;
        }
      }

      // Exponential smoothing for silky acceleration & deceleration (zero lag)
      const smoothFactor = 1 - Math.exp(-10 * dt);
      currentVelocity += (targetVelocity - currentVelocity) * smoothFactor;

      if (Math.abs(currentVelocity) > 4) {
        window.scrollBy({
          top: currentVelocity * dt,
          left: 0,
          behavior: 'instant',
        });
        updateScrollIndicator(currentVelocity < 0 ? 'up' : 'down');
      } else {
        currentVelocity = 0;
        // Brief directional pulse clear after stopping
        if (now - lastMoveTimestamp > 220) {
          updateScrollIndicator('idle');
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const moveCursor = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      pointerY = e.clientY;
      isPointerInside = true;
      setIsVisible(true);
      lastMoveTimestamp = performance.now();

      // Subtle directional chevron feedback during vertical mouse movement
      if (prevPointerY !== null && Math.abs(e.clientY - prevPointerY) > 6) {
        if (autoScrollRef.current && !isBlockedTarget) {
          updateScrollIndicator(e.clientY < prevPointerY ? 'up' : 'down');
        }
      }
      prevPointerY = e.clientY;
    };

    const handleMouseDown = (e) => {
      setIsClicked(true);
      const newRipple = {
        id: Date.now() + Math.random(),
        x: e.clientX,
        y: e.clientY,
      };
      setRipples((prev) => [...prev.slice(-4), newRipple]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
      }, 600);
    };

    const handleMouseUp = () => setIsClicked(false);

    const handleMouseLeave = () => {
      isPointerInside = false;
      pointerY = null;
      prevPointerY = null;
      setIsVisible(false);
      updateScrollIndicator('idle');
    };

    const handleMouseEnter = () => {
      isPointerInside = true;
      setIsVisible(true);
    };

    const handleWindowBlur = () => {
      isPointerInside = false;
      pointerY = null;
      updateScrollIndicator('idle');
    };

    const handleElementHover = (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const blockedEl = target.closest(
        'input, textarea, select, iframe, [role="menu"], [data-no-autoscroll]'
      );
      isBlockedTarget = Boolean(blockedEl);

      const interactiveEl = target.closest(
        'a, button, input, textarea, select, [role="button"], .glass-card, [data-cursor]'
      );
      if (interactiveEl) {
        setIsHovered(true);
        setCursorText(interactiveEl.getAttribute('data-cursor-text') || '');
      } else {
        setIsHovered(false);
        setCursorText('');
      }
    };

    window.addEventListener('mousemove', moveCursor, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseover', handleElementHover);

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseover', handleElementHover);
    };
  }, [cursorX, cursorY]);

  if (!isVisible) return null;

  return (
    <div className={styles.cursorContainer} aria-hidden="true">
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className={styles.clickRipple}
          style={{ left: ripple.x, top: ripple.y }}
        />
      ))}

      {/* Smooth trailing circular scroll cursor */}
      <motion.div
        ref={followerRef}
        data-scroll-dir="idle"
        className={`${styles.cursorFollower} ${isHovered ? styles.followerHovered : ''} ${
          isClicked ? styles.followerClicked : ''
        }`}
        style={{
          x: followerX,
          y: followerY,
          translateX: '-50%',
          translateY: '-50%',
        }}
      >
        <span className={`${styles.dirArrow} ${styles.dirArrowUp}`}></span>
        {cursorText && <span className={styles.cursorLabel}>{cursorText}</span>}
        <span className={`${styles.dirArrow} ${styles.dirArrowDown}`}></span>
      </motion.div>

      {/* Crisp inner center dot */}
      <motion.div
        className={`${styles.cursorDot} ${isHovered ? styles.dotHovered : ''} ${
          isClicked ? styles.dotClicked : ''
        }`}
        style={{
          x: cursorX,
          y: cursorY,
          translateX: '-50%',
          translateY: '-50%',
        }}
      />
    </div>
  );
}

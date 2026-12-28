import React, { useState, useEffect } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import { FaPalette } from 'react-icons/fa';
import { profile } from '../../data/profile';
import styles from './Navbar.module.css';

const navItems = [
  { label: 'Home', path: '#home' },
  { label: 'About', path: '#about' },
  { label: 'Skills', path: '#skills' },
  { label: 'Projects', path: '#projects' },
  { label: 'Education', path: '#education' },
  { label: 'Experience', path: '#experience' },
  { label: 'Contact', path: '#contact' },
];

const themesList = [
  { id: 'dark', label: 'Obsidian Dark', colors: ['#8B5CF6', '#3B82F6', '#06B6D4'] },
  { id: 'light', label: 'Clean Light', colors: ['#7c3aed', '#2563eb', '#0891b2'] },
  { id: 'emerald', label: 'Emerald Mint', colors: ['#059669', '#10B981', '#34D399'] },
  { id: 'sunset', label: 'Golden Sunset', colors: ['#D97706', '#F59E0B', '#FBBF24'] },
  { id: 'synthwave', label: 'Synthwave Neon', colors: ['#8B5CF6', '#EC4899', '#F43F5E'] },
  { id: 'cyberpunk', label: 'Cyberpunk Blue', colors: ['#2563EB', '#0EA5E9', '#06B6D4'] },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('portfolio-theme') || 'dark');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('#home');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const selectTheme = (themeId) => {
    setTheme(themeId);
    document.documentElement.setAttribute('data-theme', themeId);
    localStorage.setItem('portfolio-theme', themeId);
    setDropdownOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownOpen && !e.target.closest(`.${styles.themeSelectorContainer}`)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dropdownOpen]);

  // Prevent body scroll when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-35% 0px -55% 0px',
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveHash(`#${entry.target.id}`);
        }
      });
    }, observerOptions);

    const sections = navItems
      .map((item) => document.getElementById(item.path.slice(1)))
      .filter(Boolean);

    sections.forEach((section) => observer.observe(section));
    return () => sections.forEach((section) => observer.unobserve(section));
  }, []);

  const handleNavLinkClick = (e, path) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setActiveHash(path);
    const targetElement = document.getElementById(path.slice(1));
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', path);
    }
  };

  return (
    <header className={`${styles.navbar} ${scrolled ? styles.navbarScrolled : ''}`}>
      <div className={styles.navContainer}>
        <a
          href="#home"
          onClick={(e) => handleNavLinkClick(e, '#home')}
          className={styles.logo}
          aria-label={`${profile.fullName} Home`}
        >
          <span className={styles.logoBadge}>{profile.initials}</span>
          <span>
            {profile.brandLogo}
            <span className={styles.logoDot}>.</span>
          </span>
        </a>

        <nav aria-label="Primary Navigation">
          <ul className={styles.navLinks}>
            {navItems.map((item) => (
              <li key={item.path}>
                <a
                  href={item.path}
                  onClick={(e) => handleNavLinkClick(e, item.path)}
                  className={`${styles.navLink} ${
                    activeHash === item.path ? styles.navLinkActive : ''
                  }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.controls}>
          <div className={styles.themeSelectorContainer}>
            <button
              onClick={() => setDropdownOpen((prev) => !prev)}
              className={styles.themeSelectorBtn}
              aria-label="Select color theme"
              aria-expanded={dropdownOpen}
              title="Change Theme Palette"
            >
              <FaPalette />
              <FiChevronDown
                className={`${styles.chevron} ${dropdownOpen ? styles.chevronOpen : ''}`}
              />
            </button>

            {dropdownOpen && (
              <div className={`${styles.themeDropdown} glass-card`} role="menu">
                {themesList.map((item) => (
                  <button
                    key={item.id}
                    role="menuitem"
                    className={`${styles.themeDropdownItem} ${
                      theme === item.id ? styles.themeDropdownItemActive : ''
                    }`}
                    onClick={() => selectTheme(item.id)}
                  >
                    <span className={styles.themeLabel}>{item.label}</span>
                    <div className={styles.themePalette}>
                      {item.colors.map((color, idx) => (
                        <span
                          key={idx}
                          className={styles.themeColorDot}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            className={`${styles.hamburger} ${mobileMenuOpen ? styles.hamburgerActive : ''}`}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>

        {/* Mobile menu backdrop */}
        {mobileMenuOpen && (
          <div
            className={styles.mobileBackdrop}
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        <ul
          className={`${styles.mobileMenu} ${mobileMenuOpen ? styles.mobileMenuActive : ''}`}
          aria-hidden={!mobileMenuOpen}
        >
          {navItems.map((item) => (
            <li key={item.path}>
              <a
                href={item.path}
                onClick={(e) => handleNavLinkClick(e, item.path)}
                className={`${styles.navLink} ${
                  activeHash === item.path ? styles.navLinkActive : ''
                }`}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

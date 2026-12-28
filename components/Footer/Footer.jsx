import React from 'react';
import { FaWhatsapp, FaGithub, FaLinkedin, FaInstagram } from 'react-icons/fa';
import { FiMail, FiMapPin } from 'react-icons/fi';
import { profile } from '../../data/profile';
import { socialLinks, getWhatsAppLink } from '../../data/socialLinks';
import { getBlankGmailComposeUrl } from '../../utils/contactService';
import styles from './Footer.module.css';

const quickLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
];

export default function Footer() {
  const scrollTo = (e, href) => {
    e.preventDefault();
    const target = document.getElementById(href.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', href);
    }
  };

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerGrid}>
          {/* Brand */}
          <div className={styles.brandCol}>
            <a href="#home" onClick={(e) => scrollTo(e, '#home')} className={styles.brandLogo}>
              <span className={styles.brandBadge}>{profile.initials}</span>
              <span>
                {profile.brandLogo}
                <span className={styles.dot}>.</span>
              </span>
            </a>
            <p className={styles.brandDesc}>
              BCA 2nd Year Student &amp; aspiring Flutter Developer building modern cross-platform mobile apps and responsive web experiences.
            </p>
            <div className={styles.locationRow}>
              <FiMapPin />
              <span>{profile.location}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className={styles.linksCol}>
            <h4 className={styles.colTitle}>Quick Links</h4>
            <ul className={styles.linkList}>
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={(e) => scrollTo(e, link.href)}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div className={styles.connectCol}>
            <h4 className={styles.colTitle}>Let&apos;s Connect</h4>
            <div className={styles.socials}>
              <a
                href={socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className={styles.socialLink}
              >
                <FaGithub />
              </a>
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className={styles.socialLink}
              >
                <FaLinkedin />
              </a>
              <a
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className={styles.socialLink}
              >
                <FaInstagram />
              </a>
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className={styles.socialLink}
              >
                <FaWhatsapp />
              </a>
              <a
                href={getBlankGmailComposeUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Email via Gmail"
                title={`Email ${socialLinks.email}`}
                className={styles.socialLink}
              >
                <FiMail />
              </a>
            </div>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <p className={styles.copyright}>
            &copy; {new Date().getFullYear()} {profile.fullName}. All Rights Reserved.
          </p>
          <p className={styles.tagline}>Flutter Developer &bull; BCA 2nd Year &bull; Future Businessman</p>
        </div>
      </div>
    </footer>
  );
}

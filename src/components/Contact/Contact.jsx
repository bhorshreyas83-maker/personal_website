import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiMail,
  FiPhone,
  FiMapPin,
  FiSend,
  FiCheckCircle,
  FiAlertCircle,
  FiRefreshCw,
  FiExternalLink,
  FiCopy,
  FiCheck,
} from 'react-icons/fi';
import { FaWhatsapp, FaGithub, FaLinkedin, FaInstagram } from 'react-icons/fa';
import { socialLinks, getWhatsAppLink } from '../../data/socialLinks';
import {
  sendContactMessage,
  buildDirectEmailLinks,
  getBlankGmailComposeUrl,
} from '../../utils/contactService';
import styles from './Contact.module.css';

const initialFormState = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
  website: '', // honeypot spam trap
};

function validateForm(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (name.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (phone && !/^[+\d\s\-()]{7,20}$/.test(phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (subject.length < 3) {
    errors.subject = 'Please add a short subject (at least 3 characters).';
  }
  if (message.length < 10) {
    errors.message = 'Please write at least 10 characters in your message.';
  }

  return errors;
}

export default function Contact() {
  const [formData, setFormData] = useState(initialFormState);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({
    type: 'idle',
    mode: '',
    message: '',
    gmailUrl: '',
    mailtoUrl: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const blankGmailUrl = getBlankGmailComposeUrl();

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(socialLinks.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors in restricted browsers
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (status.type === 'error') {
      setStatus({ type: 'idle', mode: '', message: '', gmailUrl: '', mailtoUrl: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatus({
        type: 'error',
        mode: '',
        message: 'Please fix the highlighted fields before sending.',
        gmailUrl: '',
        mailtoUrl: '',
      });
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
        website: formData.website,
      };

      const result = await sendContactMessage(payload);

      setStatus({
        type: 'success',
        mode: result.mode,
        message: result.message,
        gmailUrl: result.gmailUrl,
        mailtoUrl: result.mailtoUrl,
      });
      setFormData(initialFormState);
    } catch (error) {
      if (error.fieldErrors) {
        setFieldErrors(error.fieldErrors);
      }
      const fallback = buildDirectEmailLinks(formData);
      setStatus({
        type: 'error',
        mode: '',
        message:
          error.message ||
          'Could not send automatically. Click below to send directly via email.',
        gmailUrl: fallback.gmailUrl,
        mailtoUrl: fallback.mailtoUrl,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData(initialFormState);
    setFieldErrors({});
    setStatus({ type: 'idle', mode: '', message: '', gmailUrl: '', mailtoUrl: '' });
  };

  const scrollTransition = { type: 'spring', stiffness: 60, damping: 16 };

  return (
    <section id="contact" className={styles.contactSection}>
      <div className="container">
        <div className={styles.titleWrapper}>
          <span className="section-eyebrow">// Get In Touch</span>
          <h2 className={styles.title}>
            Contact <span className="gradient-text">Me</span>
          </h2>
          <p className={styles.subtitle}>
            Have an internship opportunity, app idea, or question? Send me a direct email anytime!
          </p>
        </div>

        <div className={styles.contactGrid}>
          {/* Left Column: Contact Details & Socials */}
          <motion.div
            className={styles.contactInfo}
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={scrollTransition}
          >
            <div>
              <h3 className={styles.heading}>Let&apos;s build something impactful</h3>
              <p className={styles.text}>
                I am open to Flutter &amp; software development internships, freelance web projects, and exciting collaborations.
              </p>
            </div>

            <div className={styles.detailsList}>
              <div className={`${styles.detailCard} glass-card`}>
                <div className={styles.iconWrapper}>
                  <FiMail />
                </div>
                <div className={styles.detailBody}>
                  <div className={styles.detailTitle}>Direct Email (Click to Open)</div>
                  <a
                    href={blankGmailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.detailValue}
                  >
                    {socialLinks.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={styles.copyBtn}
                  aria-label="Copy email address"
                  title={copied ? 'Copied!' : 'Copy email'}
                >
                  {copied ? <FiCheck /> : <FiCopy />}
                </button>
              </div>

              <div className={`${styles.detailCard} glass-card`}>
                <div className={styles.iconWrapper}>
                  <FiPhone />
                </div>
                <div className={styles.detailBody}>
                  <div className={styles.detailTitle}>Phone</div>
                  <a
                    href={`tel:${socialLinks.phone.replace(/\s+/g, '')}`}
                    className={styles.detailValue}
                  >
                    {socialLinks.phone}
                  </a>
                </div>
              </div>

              <div className={`${styles.detailCard} glass-card`}>
                <div className={styles.iconWrapper}>
                  <FiMapPin />
                </div>
                <div className={styles.detailBody}>
                  <div className={styles.detailTitle}>Location</div>
                  <span className={styles.detailValue}>{socialLinks.location}</span>
                </div>
              </div>
            </div>

            <div className={styles.actionGrid}>
              <a
                href={blankGmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <FiMail /> Open Gmail
              </a>
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <FaWhatsapp /> WhatsApp Chat
              </a>
            </div>

            <div className={styles.socialsWrapper}>
              <h4 className={styles.socialsTitle}>Connect with me</h4>
              <ul className={styles.socialsList}>
                <li>
                  <a
                    href={socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.socialBtn} ${styles.githubBtn}`}
                    aria-label="GitHub Profile"
                    title="GitHub"
                  >
                    <FaGithub />
                  </a>
                </li>
                <li>
                  <a
                    href={socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.socialBtn} ${styles.linkedinBtn}`}
                    aria-label="LinkedIn Profile"
                    title="LinkedIn"
                  >
                    <FaLinkedin />
                  </a>
                </li>
                <li>
                  <a
                    href={socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.socialBtn} ${styles.instagramBtn}`}
                    aria-label="Instagram Profile"
                    title="Instagram"
                  >
                    <FaInstagram />
                  </a>
                </li>
                <li>
                  <a
                    href={getWhatsAppLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.socialBtn} ${styles.whatsappBtn}`}
                    aria-label="WhatsApp Chat"
                    title="WhatsApp"
                  >
                    <FaWhatsapp />
                  </a>
                </li>
              </ul>
            </div>
          </motion.div>

          {/* Right Column: Validated Direct Email Form */}
          <motion.div
            className={`${styles.formCard} glass-card`}
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={scrollTransition}
          >
            <AnimatePresence mode="wait">
              {status.type === 'success' ? (
                <motion.div
                  key="success-state"
                  className={styles.successBox}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                >
                  <div className={styles.successIconWrap}>
                    <FiCheckCircle />
                  </div>
                  <h3 className={styles.successTitle}>
                    {status.mode === 'direct-email' ? 'Ready to Send!' : 'Message Sent!'}
                  </h3>
                  <p className={styles.successText}>{status.message}</p>

                  {status.mode === 'direct-email' && (
                    <div className={styles.directEmailActions}>
                      <a
                        href={status.gmailUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                      >
                        <FiExternalLink /> Open in Gmail
                      </a>
                      <a href={status.mailtoUrl} className="btn btn-secondary">
                        <FiMail /> Open Email App
                      </a>
                    </div>
                  )}

                  <button
                    type="button"
                    className={styles.resetTextBtn}
                    onClick={resetForm}
                  >
                    <FiRefreshCw /> Send Another Message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form"
                  onSubmit={handleSubmit}
                  noValidate
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className={styles.formHeader}>
                    <h3>Send a Direct Message</h3>
                    <p>
                      Click Send to email directly to{' '}
                      <strong className={styles.emailHighlight}>{socialLinks.email}</strong>.
                    </p>
                  </div>

                  {/* Honeypot field hidden from humans */}
                  <div className={styles.honeypot} aria-hidden="true">
                    <label htmlFor="website">Website</label>
                    <input
                      type="text"
                      id="website"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={handleChange}
                    />
                  </div>

                  {status.type === 'error' && status.message && (
                    <div className={styles.errorBanner} role="alert">
                      <FiAlertCircle className={styles.errorBannerIcon} />
                      <div>
                        <p>{status.message}</p>
                        {status.gmailUrl && (
                          <a
                            href={status.gmailUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.fallbackEmailLink}
                          >
                            Open Gmail directly: {socialLinks.email}
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        autoComplete="name"
                        placeholder=" "
                        aria-invalid={Boolean(fieldErrors.name)}
                        className={`${styles.input} ${fieldErrors.name ? styles.inputError : ''}`}
                      />
                      <label htmlFor="name" className={styles.label}>
                        Your Name *
                      </label>
                      {fieldErrors.name && (
                        <span className={styles.fieldError}>{fieldErrors.name}</span>
                      )}
                    </div>

                    <div className={styles.formGroup}>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        autoComplete="email"
                        placeholder=" "
                        aria-invalid={Boolean(fieldErrors.email)}
                        className={`${styles.input} ${fieldErrors.email ? styles.inputError : ''}`}
                      />
                      <label htmlFor="email" className={styles.label}>
                        Your Email *
                      </label>
                      {fieldErrors.email && (
                        <span className={styles.fieldError}>{fieldErrors.email}</span>
                      )}
                    </div>

                    <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        autoComplete="tel"
                        placeholder=" "
                        aria-invalid={Boolean(fieldErrors.phone)}
                        className={`${styles.input} ${fieldErrors.phone ? styles.inputError : ''}`}
                      />
                      <label htmlFor="phone" className={styles.label}>
                        Phone Number (Optional)
                      </label>
                      {fieldErrors.phone && (
                        <span className={styles.fieldError}>{fieldErrors.phone}</span>
                      )}
                    </div>

                    <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        placeholder=" "
                        aria-invalid={Boolean(fieldErrors.subject)}
                        className={`${styles.input} ${fieldErrors.subject ? styles.inputError : ''}`}
                      />
                      <label htmlFor="subject" className={styles.label}>
                        Subject *
                      </label>
                      {fieldErrors.subject && (
                        <span className={styles.fieldError}>{fieldErrors.subject}</span>
                      )}
                    </div>

                    <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                      <textarea
                        id="message"
                        name="message"
                        rows="5"
                        maxLength={5000}
                        value={formData.message}
                        onChange={handleChange}
                        required
                        placeholder=" "
                        aria-invalid={Boolean(fieldErrors.message)}
                        className={`${styles.textarea} ${
                          fieldErrors.message ? styles.inputError : ''
                        }`}
                      />
                      <label htmlFor="message" className={styles.label}>
                        Your Message *
                      </label>
                      <div className={styles.textareaFooter}>
                        {fieldErrors.message ? (
                          <span className={styles.fieldError}>{fieldErrors.message}</span>
                        ) : (
                          <span></span>
                        )}
                        <span className={styles.charCount}>
                          {formData.message.length}/5000
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`btn btn-primary ${styles.submitBtn}`}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className={styles.spinner} aria-hidden="true"></span>
                        Sending Message...
                      </>
                    ) : (
                      <>
                        Send Message <FiSend />
                      </>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Google Map */}
        <motion.div
          className={`${styles.mapCard} glass-card`}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={scrollTransition}
        >
          <iframe
            src="https://maps.google.com/maps?q=Sangamner,%20Maharashtra,%20India&t=&z=13&ie=UTF8&iwloc=&output=embed"
            title="Sangamner Location Map"
            className={styles.mapIframe}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </motion.div>
      </div>
    </section>
  );
}

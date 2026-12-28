import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiDownload,
  FiExternalLink,
  FiEye,
  FiFileText,
  FiMaximize2,
  FiX,
} from 'react-icons/fi';
import { profile } from '../../data/profile';
import styles from './Resume.module.css';

function ResumePaperCard() {
  return (
    <div className={styles.paper}>
      {/* Exact Header */}
      <div className={styles.paperHeader}>
        <h3 className={styles.paperName}>SHREYAS SURESH BHOR</h3>
        <p className={styles.paperContact}>
          Ghulewadi, Tal. Sangamner, District Ahilyanagar, Maharashtra, India | +91 9699376607 | bhorshreyas443@gmail.com
        </p>
        <p className={styles.paperSubtitle}>WEB DEVELOPER | APP DEVELOPER</p>
      </div>

      {/* Professional Summary */}
      <div className={styles.paperSection}>
        <h4 className={styles.paperHeading}>PROFESSIONAL SUMMARY</h4>
        <p className={styles.paperText}>
          Motivated Bachelor of Computer Applications (BCA) student with hands-on experience in full-stack web and mobile application development. Proficient in HTML, CSS, JavaScript, React.js, Flutter, Dart, Node.js, and MySQL. Proven track record through software development internships and industry training at BAAP Company. Strong problem-solver passionate about building scalable digital solutions and learning emerging technologies.
        </p>
      </div>

      {/* Education */}
      <div className={styles.paperSection}>
        <h4 className={styles.paperHeading}>EDUCATION</h4>
        <ul className={styles.paperList}>
          <li>
            <strong>Bachelor of Computer Applications (BCA)</strong> &ndash; 2nd Year (Pursuing), University of Mysore
          </li>
        </ul>
      </div>

      {/* Technical Skills */}
      <div className={styles.paperSection}>
        <h4 className={styles.paperHeading}>TECHNICAL SKILLS</h4>
        <ul className={styles.paperList}>
          <li>
            <strong>Frontend Development:</strong> HTML5, CSS3, Bootstrap, JavaScript, React.js
          </li>
          <li>
            <strong>Mobile Application Development:</strong> Flutter, Dart
          </li>
          <li>
            <strong>Backend Development:</strong> Node.js
          </li>
          <li>
            <strong>Database Management:</strong> MySQL
          </li>
          <li>
            <strong>Cloud &amp; Backend Services:</strong> Firebase
          </li>
          <li>
            <strong>Tools:</strong> GitHub, GitLab, Visual Studio Code
          </li>
        </ul>
      </div>

      {/* Professional Experience */}
      <div className={styles.paperSection}>
        <h4 className={styles.paperHeading}>PROFESSIONAL EXPERIENCE</h4>
        <h5 className={styles.paperRoleTitle}>Software Development Intern</h5>
        <ul className={styles.paperList}>
          <li>
            Engineered responsive web interfaces and cross-platform mobile application modules using React.js and Flutter.
          </li>
          <li>
            Collaborated with backend teams to integrate RESTful APIs and Node.js microservices with MySQL databases.
          </li>
          <li>
            Participated in code reviews, bug fixes, automated testing, and performance optimization to enhance system stability.
          </li>
          <li>
            Applied Agile software development methodologies to manage tasks, sprints, and version control via Git.
          </li>
        </ul>
      </div>

      {/* Projects */}
      <div className={styles.paperSection}>
        <h4 className={styles.paperHeading}>PROJECTS</h4>

        <div className={styles.paperProjectBlock}>
          <h5 className={styles.paperProjectTitle}>1. Personal Website</h5>
          <ul className={styles.paperList}>
            <li>Developed a personal website using HTML, CSS, Bootstrap React, and JavaScript.</li>
            <li>Created a responsive and user-friendly website interface.</li>
            <li>Showcased personal information, skills, and development work.</li>
          </ul>
        </div>

        <div className={styles.paperProjectBlock}>
          <h5 className={styles.paperProjectTitle}>2. Office Book App (Flutter)</h5>
          <ul className={styles.paperList}>
            <li>Developed a mobile application using Flutter and Dart.</li>
            <li>Implemented login, dashboard, navigation, and multiple app screens.</li>
            <li>Worked on UI design and application functionality.</li>
            <li>Built and generated an Android APK.</li>
          </ul>
        </div>

        <div className={styles.paperProjectBlock}>
          <h5 className={styles.paperProjectTitle}>3. Shetkari Application</h5>
          <ul className={styles.paperList}>
            <li>
              Designed and developed a mobile application tailored for agricultural support and services using Flutter and Firebase.
            </li>
            <li>
              Integrated real-time database management and authentication features to assist farmers effectively.
            </li>
            <li>
              Created an intuitive, responsive UI focused on user accessibility and seamless local user experience.
            </li>
          </ul>
        </div>
      </div>

      {/* Certifications */}
      <div className={styles.paperSection}>
        <h4 className={styles.paperHeading}>CERTIFICATIONS</h4>
        <ul className={styles.paperList}>
          <li>Flutter &amp; Dart Development Certification</li>
          <li>Dart Programming and Mobile Application Development Training</li>
        </ul>
      </div>

      {/* Languages */}
      <div className={styles.paperSection}>
        <h4 className={styles.paperHeading}>LANGUAGES</h4>
        <p className={styles.paperText}>English &nbsp;|&nbsp; Hindi &nbsp;|&nbsp; Marathi</p>
      </div>
    </div>
  );
}

export default function Resume() {
  const [viewMode, setViewMode] = useState('visual');
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <section id="resume" className={styles.resumeSection}>
      <div className="container">
        <div className={styles.titleWrapper}>
          <span className="section-eyebrow">// Curriculum Vitae</span>
          <h2 className={styles.title}>
            My <span className="gradient-text">Resume</span>
          </h2>
          <p className={styles.subtitle}>
            Preview my resume below or download the PDF copy.
          </p>
        </div>

        <motion.div
          className={`${styles.resumeShell} glass-card`}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ type: 'spring', stiffness: 60, damping: 16 }}
        >
          {/* Action Toolbar */}
          <div className={styles.toolbar}>
            <div className={styles.viewSwitch} role="tablist" aria-label="Resume preview mode">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'visual'}
                className={`${styles.switchBtn} ${
                  viewMode === 'visual' ? styles.switchBtnActive : ''
                }`}
                onClick={() => setViewMode('visual')}
              >
                <FiEye /> Visual Preview
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'pdf'}
                className={`${styles.switchBtn} ${
                  viewMode === 'pdf' ? styles.switchBtnActive : ''
                }`}
                onClick={() => setViewMode('pdf')}
              >
                <FiFileText /> PDF Viewer
              </button>
            </div>

            <div className={styles.toolbarActions}>
              <button
                type="button"
                className={styles.iconActionBtn}
                onClick={() => setIsFullscreen(true)}
                aria-label="Expand resume preview"
                title="Expand preview"
              >
                <FiMaximize2 />
                <span>Expand</span>
              </button>
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <FiExternalLink /> View PDF
              </a>
              <a
                href={profile.resumeUrl}
                download={profile.resumeFilename}
                className="btn btn-primary"
              >
                <FiDownload /> Download Resume
              </a>
            </div>
          </div>

          {/* Preview Body */}
          <div className={styles.previewArea} data-no-autoscroll="true">
            <AnimatePresence mode="wait">
              {viewMode === 'visual' ? (
                <motion.div
                  key="visual-preview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  <ResumePaperCard />
                </motion.div>
              ) : (
                <motion.div
                  key="pdf-preview"
                  className={styles.pdfFrameWrap}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  <iframe
                    src={`${profile.resumeUrl}#view=FitH&toolbar=1`}
                    title="Shreyas Suresh Bhor Resume PDF"
                    className={styles.pdfIframe}
                  />
                  <p className={styles.pdfHint}>
                    If the embedded PDF does not render in your browser,{' '}
                    <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
                      open it in a new tab
                    </a>{' '}
                    or click <strong>Download Resume</strong> above.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Fullscreen Modal */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            className={styles.modalBackdrop}
            data-no-autoscroll="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsFullscreen(false)}
          >
            <motion.div
              className={styles.modalContent}
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <span className={styles.modalTitle}>
                  <FiFileText /> {profile.resumeFilename}
                </span>
                <div className={styles.modalBtns}>
                  <a
                    href={profile.resumeUrl}
                    download={profile.resumeFilename}
                    className="btn btn-primary"
                  >
                    <FiDownload /> Download
                  </a>
                  <button
                    type="button"
                    className={styles.closeBtn}
                    onClick={() => setIsFullscreen(false)}
                    aria-label="Close resume preview"
                  >
                    <FiX />
                  </button>
                </div>
              </div>
              <div className={styles.modalBody}>
                <ResumePaperCard />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

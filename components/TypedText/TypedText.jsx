import React, { useState, useEffect } from 'react';

export default function TypedText({
  strings = [],
  typeSpeed = 75,
  backSpeed = 40,
  backDelay = 1600,
}) {
  const [stringIndex, setStringIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!strings.length) return;

    const currentFullText = strings[stringIndex % strings.length];
    let delay = isDeleting ? backSpeed : typeSpeed;

    if (!isDeleting && displayedText === currentFullText) {
      delay = backDelay;
    } else if (isDeleting && displayedText === '') {
      delay = 350;
    }

    const timeout = setTimeout(() => {
      if (!isDeleting && displayedText === currentFullText) {
        setIsDeleting(true);
      } else if (isDeleting && displayedText === '') {
        setIsDeleting(false);
        setStringIndex((prev) => (prev + 1) % strings.length);
      } else {
        setDisplayedText((prev) =>
          isDeleting
            ? currentFullText.substring(0, prev.length - 1)
            : currentFullText.substring(0, prev.length + 1)
        );
      }
    }, delay);

    return () => clearTimeout(timeout);
  }, [displayedText, isDeleting, stringIndex, strings, typeSpeed, backSpeed, backDelay]);

  return (
    <span
      style={{
        borderRight: '3px solid var(--accent-cyan)',
        paddingRight: '6px',
        animation: 'blink 0.85s step-end infinite',
        minHeight: '1.2em',
        display: 'inline-block',
      }}
      aria-live="polite"
    >
      {displayedText}
    </span>
  );
}

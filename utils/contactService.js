import { socialLinks } from '../data/socialLinks';

/**
 * Clean blank Gmail compose link (no pre-filled subject/body) so visitors
 * write their own personal message directly to bhorshreyas83@gmail.com.
 */
export function getBlankGmailComposeUrl() {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(socialLinks.email)}`;
}

/**
 * Pre-filled fallback Gmail/mailto links containing the form submission details
 * (used only if an automatic send fails).
 */
export function buildDirectEmailLinks({ name = '', email = '', phone = '', subject = '', message = '' }) {
  const to = socialLinks.email;
  const finalSubject = subject.trim() || 'Portfolio Inquiry';

  const bodyLines = [
    message.trim(),
    '',
    '---',
    `Name: ${name.trim() || 'Not provided'}`,
    `Email: ${email.trim() || 'Not provided'}`,
    `Phone: ${phone.trim() || 'Not provided'}`,
  ];
  const body = bodyLines.join('\n');

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    to
  )}&su=${encodeURIComponent(finalSubject)}&body=${encodeURIComponent(body)}`;

  const mailtoUrl = `mailto:${to}?subject=${encodeURIComponent(
    finalSubject
  )}&body=${encodeURIComponent(body)}`;

  return { to, gmailUrl, mailtoUrl };
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Automatically delivers the contact form submission as a clean table email
 * directly to bhorshreyas83@gmail.com.
 *
 * Priority order:
 * 1. Web3Forms (if VITE_WEB3FORMS_ACCESS_KEY is set in .env)
 * 2. EmailJS (if VITE_EMAILJS_* keys are set in .env)
 * 3. Express + Nodemailer backend (/api/contact, if running)
 * 4. FormSubmit AJAX (_template: 'table') -> exact clean table email to bhorshreyas83@gmail.com
 */
export async function sendContactMessage(payload) {
  const web3FormsKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
  const emailJsServiceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const emailJsTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const emailJsPublicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  const contactApiUrl = import.meta.env.VITE_CONTACT_API_URL || '/api/contact';
  const formSubmitEmail = import.meta.env.VITE_FORMSUBMIT_EMAIL || socialLinks.email;

  const links = buildDirectEmailLinks(payload);

  // 1. Web3Forms (optional .env)
  if (web3FormsKey) {
    const response = await fetchWithTimeout(
      'https://api.web3forms.com/submit',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: web3FormsKey,
          subject: payload.subject,
          from_name: payload.name,
          name: payload.name,
          email: payload.email,
          phone: payload.phone || 'Not provided',
          message: payload.message,
          botcheck: payload.website || '',
        }),
      },
      10000
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to send message via Web3Forms.');
    }

    return {
      success: true,
      mode: 'api',
      provider: 'web3forms',
      ...links,
      message: `Your message has been delivered directly to ${links.to}!`,
    };
  }

  // 2. EmailJS (optional .env)
  if (emailJsServiceId && emailJsTemplateId && emailJsPublicKey) {
    const response = await fetchWithTimeout(
      'https://api.emailjs.com/api/v1.0/email/send',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: emailJsServiceId,
          template_id: emailJsTemplateId,
          user_id: emailJsPublicKey,
          template_params: {
            from_name: payload.name,
            from_email: payload.email,
            reply_to: payload.email,
            phone: payload.phone || 'Not provided',
            subject: payload.subject,
            message: payload.message,
            to_email: links.to,
          },
        }),
      },
      10000
    );

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(errorText || 'Failed to send message via EmailJS.');
    }

    return {
      success: true,
      mode: 'api',
      provider: 'emailjs',
      ...links,
      message: `Your message has been delivered directly to ${links.to}!`,
    };
  }

  // 3. Express + Nodemailer backend (only check when running locally or VITE_CONTACT_API_URL is configured)
  const isLocalHost =
    typeof window !== 'undefined' &&
    /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);

  if (isLocalHost || import.meta.env.VITE_CONTACT_API_URL) {
    try {
      const response = await fetchWithTimeout(
        contactApiUrl,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        },
        1200
      );

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        if (response.ok && data.success) {
          return {
            success: true,
            mode: 'api',
            provider: 'backend',
            ...links,
            message:
              data.message || `Your message has been delivered directly to ${links.to}!`,
          };
        }
        if (response.status === 400 || response.status === 429) {
          const err = new Error(data.message || 'Please check your input and try again.');
          err.fieldErrors = data.errors || null;
          throw err;
        }
      }
    } catch (err) {
      if (err.fieldErrors) {
        throw err;
      }
      // Backend not running -> proceed directly to FormSubmit table email
    }
  }

  // 4. FormSubmit AJAX (exact clean table email delivered to bhorshreyas83@gmail.com)
  // Note: FormSubmit's free relay can take 30-60s to return HTTP 200, so allow 75s.
  let response;
  try {
    response = await fetchWithTimeout(
      `https://formsubmit.co/ajax/${encodeURIComponent(formSubmitEmail)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          phone: payload.phone || 'Not provided',
          subject: payload.subject,
          message: payload.message,
          _subject: payload.subject,
          _template: 'table',
          _captcha: 'false',
        }),
      },
      75000
    );
  } catch (err) {
    throw new Error(
      'Email server took too long to respond. Please try again or click below to send directly via Gmail.',
      { cause: err }
    );
  }

  if (!response.ok) {
    throw new Error(
      'Email server is temporarily busy. Please try again in a moment or click below to send directly via Gmail.'
    );
  }

  const data = await response.json().catch(() => ({}));
  const delivered = data.success === true || data.success === 'true';
  if (!delivered) {
    throw new Error(
      data.message ||
        'Could not send automatically right now. Please click below to send directly via Gmail.'
    );
  }

  return {
    success: true,
    mode: 'api',
    provider: 'formsubmit',
    ...links,
    message: `Your message has been sent directly to ${links.to}! Thank you for reaching out.`,
  };
}

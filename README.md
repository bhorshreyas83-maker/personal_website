# Shreyas Suresh Bhor — Developer Portfolio

A modern, responsive, dark-themed developer portfolio built with **React + Vite**, **Framer Motion**, and an optional **Express + Nodemailer** secure contact API.

## Highlights

- **Modern Dark Obsidian UI** with gradients, glassmorphism cards, subtle ambient glow orbs, interactive particles, and **6 selectable color themes**
- **Typing Hero Animation** (`Flutter Developer | BCA Student | App Developer | Software Developer`)
- **All 10 Core Skills** with brand icons, proficiency badges, animated progress bars, and category filter tabs:
  - Flutter, Dart, Firebase, HTML, CSS, JavaScript, C Programming, Java, Responsive Web Design, Git & GitHub
  - Plus React.js, Node.js, and MySQL preserved from the original portfolio
- **Filterable Projects** with GitHub links, status/featured badges, lazy-loaded images, and upcoming Flutter showcase card
- **Secure Contact Form** with full validation, honeypot spam trap, rate limiting, loading animation, inline error states, and success screen
- **Downloadable PDF Resume** (`public/resume.pdf`)
- **Extra Polish**: Top scroll progress bar, circular-progress Back-to-Top button, WhatsApp quick chat, multi-column footer, SEO meta tags + JSON-LD structured data, reduced-motion support

## Easy Editing

All personal information is centralized in `data/`:

- [data/profile.js](data/profile.js) — Name, intro, typing strings, stats, objectives, education, experience, achievements, and goals
- [data/skills.js](data/skills.js) — Skills, categories, icons, colors, summaries, and percentages
- [data/projects.js](data/projects.js) — Project cards, tags, images, GitHub URLs, and live demo URLs
- [data/socialLinks.js](data/socialLinks.js) — Email, phone, WhatsApp, GitHub, LinkedIn, and **Instagram** URL (replace the Instagram placeholder with your profile URL)
- `public/resume.pdf` — Replace anytime with your updated CV PDF

## Running Locally

```bash
npm install
npm run dev
```

For production builds:

```bash
npm run build
npm run preview
npm run lint
```

## Contact Form Email Setup (No Exposed Secrets)

Copy `.env.example` to `.env` (never commit `.env` to GitHub). Two secure options are supported:

### Option 1: EmailJS (Best for Static Hosting — Vercel, Netlify, GitHub Pages)
Set only your **public** EmailJS identifiers in `.env`:
```env
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

### Option 2: Express + Nodemailer Backend (`npm run server`)
Private SMTP credentials stay strictly server-side inside `.env`:
```env
PORT=5000
ALLOWED_ORIGINS=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-google-app-password
SMTP_FROM=your-email@gmail.com
CONTACT_RECEIVER_EMAIL=bhorshreyas83@gmail.com
```
Start the backend with:
```bash
npm run server
```
Health check: `GET http://localhost:5000/api/contact/health`

> If neither EmailJS nor the backend SMTP server is configured, the contact form attempts the FormSubmit AJAX fallback using `VITE_FORMSUBMIT_EMAIL` (requires a one-time inbox confirmation click in your email).

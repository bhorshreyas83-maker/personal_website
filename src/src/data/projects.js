import officeBookImg from '../assets/office-book-project.jpg';
import shetkariImg from '../assets/shetkari-project.jpg';

export const projects = [
  {
    id: 1,
    title: 'Office Book App (Flutter)',
    category: 'Flutter',
    featured: true,
    status: 'Android APK',
    description:
      'A cross-platform Flutter mobile application built for office management and daily workflow tracking. Includes secure login, structured dashboard, smooth multi-screen navigation, clean Material UI, and a compiled Android APK build.',
    image: officeBookImg,
    tags: ['Flutter', 'Dart', 'Material UI', 'Android APK'],
    github: 'https://github.com/bhorshreyas83-maker',
    githubLabel: 'View on GitHub',
    demo: null,
  },
  {
    id: 2,
    title: 'Shetkari App (Flutter)',
    category: 'Flutter',
    featured: true,
    status: 'Firebase App',
    description:
      'An agricultural support mobile application designed for farmers using Flutter and Firebase. Integrates Firebase Authentication, real-time cloud database sync, and an accessible, responsive UI built for smooth local usability.',
    image: shetkariImg,
    tags: ['Flutter', 'Dart', 'Firebase', 'Realtime DB'],
    github: 'https://github.com/bhorshreyas83-maker',
    githubLabel: 'View on GitHub',
    demo: null,
  },
  {
    id: 3,
    title: 'Personal Website (React)',
    category: 'Personal Website',
    featured: true,
    status: 'Live Source',
    description:
      'My personal developer portfolio website built with React.js, HTML5, CSS3, Bootstrap-inspired responsive grids, JavaScript, and Framer Motion—featuring dark glassmorphism UI, smooth scroll animations, interactive resume preview, and secure email contact integration.',
    image:
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=1000',
    tags: ['React.js', 'JavaScript', 'CSS3', 'Responsive UI'],
    github: 'https://github.com/bhorshreyas83-maker/personal_website',
    githubLabel: 'View Code',
    demo: '#home',
    demoLabel: 'Live Site',
  },
];

export const projectCategories = ['All', 'Flutter', 'Personal Website'];

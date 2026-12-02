// ============================================================
// ASHIVAM TECHNOLOGIES — CENTRALIZED CONTENT CONFIGURATION
// Edit this file to update all website content
// ============================================================

export const COMPANY = {
  name: 'Ashivam Technologies',
  tagline: 'Endless Innovation. Limitless Possibilities.',
  description:
    'We are a modern technology company building scalable software, digital products, and innovative experiences that move ideas forward.',
  email: 'ashivamtechnologies@gmail.com',
  phone: '+91 92772 29978',
  location: 'Agra, Uttar Pradesh, India',
  headquarters: 'Agra, Uttar Pradesh, India',
  headquartersShort: 'Agra • Uttar Pradesh • India',
  linkedin: 'https://www.linkedin.com/company/ashivam/',
  github: 'https://github.com/AshivamTechnologies',
  instagram: 'https://instagram.com/ashivamtechnologies',
  founded: '2023',
  copyright: '© 2026 Ashivam Technologies. All rights reserved.',
};

export const STATS = [
  { value: null, label: 'Active Projects', display: 'Growing', iconKey: 'Active Projects' },
  { value: null, label: 'Technologies Used', display: '15+', iconKey: 'Technologies Used' },
  { value: null, label: 'Developers & Contributors', display: 'Building', iconKey: 'Developers & Contributors' },
  { value: null, label: 'Ideas in Development', display: 'Always', iconKey: 'Ideas in Development' },
];

export const SERVICES = [
  {
    id: 'web',
    title: 'Web Platforms & E-Commerce',
    description:
      'High-speed enterprise websites, digital publishing portals, and scalable commerce platforms built with React, Next.js, and modern TypeScript.',
    color: '#e6c55c',
  },
  {
    id: 'mobile',
    title: 'Android & Mobile Engineering',
    description:
      'Native Android and adaptive mobile applications engineered for smooth offline capability, responsive UI, and dependable field performance.',
    color: '#3DDC84',
  },
  {
    id: 'software',
    title: 'ERP & Business Systems',
    description:
      'Custom ERP suites, school management portals, and role-based operations platforms tailored cleanly around real institutional workflows.',
    color: '#60a5fa',
  },
  {
    id: 'uiux',
    title: 'UI/UX & Design Systems',
    description:
      'Editorial typography, responsive multi-device component libraries, and accessible interfaces balancing clarity with modern brand craft.',
    color: '#d4af37',
  },
  {
    id: 'backend',
    title: 'Backend, APIs & Cloud',
    description:
      'Security-hardened REST APIs, relational and document databases, authentication architecture, and automated production deployments.',
    color: '#38bdf8',
  },
  {
    id: 'digital',
    title: 'AI Workflows & Automation',
    description:
      'Intelligent digital products, AI concierge experiences, real-time WebSocket systems, and automated business process integrations.',
    color: '#a78bfa',
  },
];

export const SOLUTIONS = [
  {
    id: 'edtech',
    title: 'Education Technology',
    description: 'Learning platforms, student portals and digital classroom experiences.',
    gradient: 'linear-gradient(135deg, rgba(230, 197, 92, 0.15) 0%, rgba(197, 155, 39, 0.05) 100%)',
  },
  {
    id: 'business',
    title: 'Business Software',
    description: 'Tools and platforms that streamline business workflows and operations.',
    gradient: 'linear-gradient(135deg, rgba(96, 165, 250, 0.15) 0%, rgba(56, 189, 248, 0.05) 100%)',
  },
  {
    id: 'mgmt',
    title: 'Management Systems',
    description: 'Smart management solutions for organizations and institutions.',
    gradient: 'linear-gradient(135deg, rgba(212, 175, 55, 0.18) 0%, rgba(158, 121, 20, 0.05) 100%)',
  },
  {
    id: 'auto',
    title: 'Automation',
    description: 'Automated workflows and intelligent systems that save time and resources.',
    gradient: 'linear-gradient(135deg, rgba(56, 189, 248, 0.15) 0%, rgba(14, 165, 233, 0.05) 100%)',
  },
  {
    id: 'platform',
    title: 'Digital Platforms',
    description: 'Scalable platforms connecting users, services and data at scale.',
    gradient: 'linear-gradient(135deg, rgba(167, 139, 250, 0.15) 0%, rgba(139, 92, 246, 0.05) 100%)',
  },
  {
    id: 'apps',
    title: 'Innovative Applications',
    description: 'Creative apps and products that challenge the status quo and delight users.',
    gradient: 'linear-gradient(135deg, rgba(230, 197, 92, 0.18) 0%, rgba(56, 189, 248, 0.08) 100%)',
  },
];

export const TECH_LAYERS = [
  {
    id: 'frontend',
    label: 'Frontend Engineering',
    shortLabel: 'Frontend',
    description: 'Modern, high-performance user interfaces and responsive architectures.',
    items: [
      { name: 'React', role: 'UI Framework', category: 'frontend' },
      { name: 'TypeScript', role: 'Type Safety', category: 'frontend' },
      { name: 'JavaScript', role: 'Core Web Engine', category: 'frontend' },
    ],
  },
  {
    id: 'backend',
    label: 'Backend & Cloud',
    shortLabel: 'Backend',
    description: 'Robust server-side services, enterprise microservices and secure APIs.',
    items: [
      { name: 'Java', role: 'Enterprise Core', category: 'backend' },
      { name: 'Spring Boot', role: 'Microservices & APIs', category: 'backend' },
      { name: 'Python', role: 'Services & Automation', category: 'backend' },
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile Architecture',
    shortLabel: 'Mobile',
    description: 'Native and adaptive mobile apps engineered for speed and fluid interactions.',
    items: [
      { name: 'Android', role: 'Native Platform', category: 'mobile' },
      { name: 'Kotlin', role: 'Modern Mobile Language', category: 'mobile' },
    ],
  },
  {
    id: 'database',
    label: 'Data & Persistence',
    shortLabel: 'Database',
    description: 'Reliable relational and real-time cloud data storage infrastructures.',
    items: [
      { name: 'MySQL', role: 'Relational Database', category: 'database' },
      { name: 'Firebase', role: 'Real-Time Cloud', category: 'database' },
    ],
  },
  {
    id: 'tools',
    label: 'Tooling & Design',
    shortLabel: 'Tools & Design',
    description: 'Precision interface design, version control, and automated workflows.',
    items: [
      { name: 'Git', role: 'Version Control', category: 'tools' },
      { name: 'Figma', role: 'UI/UX Architecture', category: 'design' },
    ],
  },
];

export const TECH_STACK = [
  { name: 'React', category: 'frontend', layer: 'Frontend' },
  { name: 'TypeScript', category: 'frontend', layer: 'Frontend' },
  { name: 'JavaScript', category: 'frontend', layer: 'Frontend' },
  { name: 'Java', category: 'backend', layer: 'Backend' },
  { name: 'Spring Boot', category: 'backend', layer: 'Backend' },
  { name: 'Python', category: 'backend', layer: 'Backend' },
  { name: 'Android', category: 'mobile', layer: 'Mobile' },
  { name: 'Kotlin', category: 'mobile', layer: 'Mobile' },
  { name: 'MySQL', category: 'database', layer: 'Database' },
  { name: 'Firebase', category: 'database', layer: 'Database' },
  { name: 'Git', category: 'tools', layer: 'Tools' },
  { name: 'Figma', category: 'design', layer: 'Design' },
];

export const PROJECTS = [
  {
    id: 1,
    name: 'Tripora Reserve',
    description:
      'Luxury expedition and digital concierge platform built with editorial layouts, bespoke itinerary curation, and responsive planning workflows.',
    tags: ['TypeScript', 'React', 'Next.js'],
    category: 'Web',
    status: 'Live',
    featured: true,
    liveUrl: 'https://news-main-five.vercel.app',
    githubUrl: 'https://github.com/AshivamTechnologies/tripora-ai',
    image: null,
  },
  {
    id: 2,
    name: 'Aurelius & Co.',
    description:
      'International law firm digital platform engineered with practice-area architecture, structured typography, and PostgreSQL data modeling.',
    tags: ['TypeScript', 'React', 'Next.js', 'PostgreSQL'],
    category: 'Web',
    status: 'Live',
    featured: true,
    liveUrl: 'https://aurelius-law-platform.vercel.app',
    githubUrl: 'https://github.com/Ritikgupta-tech/aurelius-law-platform',
    image: null,
  },
  {
    id: 3,
    name: 'E News',
    description:
      'Flagship high-speed digital news and editorial publishing platform built on Next.js App Router and React 19 with category-driven content delivery.',
    tags: ['React', 'JavaScript', 'Next.js'],
    category: 'Web',
    status: 'Live',
    featured: true,
    liveUrl: 'https://news-platform-kappa.vercel.app',
    githubUrl: 'https://github.com/Ritikgupta-tech/news-platform',
    image: null,
  },
  {
    id: 4,
    name: 'Ashivam Tech School ERP',
    description:
      'Full-stack school management ERP streamlining admissions, academics, and administration with role-based JWT access control and SQLite persistence.',
    tags: ['React', 'JavaScript', 'Express', 'SQLite'],
    category: 'Software',
    status: 'Live',
    featured: true,
    liveUrl: 'https://ashivam-tech-school.vercel.app/',
    githubUrl: 'https://github.com/AshivamTechnologies/Ashivam-Tech-school',
    image: null,
  },
  {
    id: 5,
    name: 'PMC Services Platform',
    description:
      'Role-based project management and corporate services portal separating Admin, Project Manager, Employee, and Client workflows cleanly.',
    tags: ['JavaScript', 'Git'],
    category: 'Software',
    status: 'Active',
    featured: false,
    liveUrl: null,
    githubUrl: 'https://github.com/AshivamTechnologies/pmc-services-platform',
    image: null,
  },
  {
    id: 6,
    name: 'TuneRoom',
    description:
      'Real-time collaborative listening platform featuring synchronized playback state over WebSockets and a responsive TypeScript interface.',
    tags: ['TypeScript', 'React', 'WebSockets'],
    category: 'Experiments',
    status: 'Live',
    featured: true,
    liveUrl: 'https://tune-room-music.vercel.app',
    githubUrl: 'https://github.com/AshivamTechnologies/TuneRoom-Music',
    image: null,
  },
  {
    id: 7,
    name: 'EstateHub',
    description:
      'Rental and property portfolio management application engineered with modular filtering, responsive property cards, and modern React architecture.',
    tags: ['React', 'TypeScript', 'Tailwind CSS'],
    category: 'Software',
    status: 'Live',
    featured: false,
    liveUrl: 'https://estatehub-vggqsvhf.manus.space',
    githubUrl: 'https://github.com/AshivamTechnologies/estatehub',
    image: null,
  },
];

export const WHY_ASHIVAM = [
  {
    title: 'Modern Engineering',
    description:
      'We focus on current technologies and scalable development practices that are built to grow with your product.',
  },
  {
    title: 'Creative Thinking',
    description:
      'We approach every challenge from both a technical and user perspective, finding solutions that truly resonate.',
  },
  {
    title: 'Quality First',
    description:
      'Clean architecture, thoughtful design and maintainable code are non-negotiable principles in everything we build.',
  },
  {
    title: 'Future Ready',
    description:
      'Every solution is designed with tomorrow in mind — scalable, adaptable and ready for what comes next.',
  },
];

// Team roster is managed dynamically through the verified HR & Employee portal.
export const TEAM = [];

export const CAREERS = [
  { role: 'Android Developer', type: 'Internship / Contribution', open: true },
  { role: 'Web Developer (Frontend)', type: 'Internship / Contribution', open: true },
  { role: 'Backend Developer', type: 'Internship / Contribution', open: true },
  { role: 'UI/UX Designer', type: 'Internship / Contribution', open: true },
  { role: 'Frontend Developer (React)', type: 'Internship / Contribution', open: true },
  { role: 'Content & Marketing', type: 'Contribution-Based', open: true },
  { role: 'Project Lead', type: 'Contribution-Based', open: false },
];

export const CULTURE = [
  { title: 'Remote Collaboration', desc: 'Work from wherever you thrive — our team spans cities and time zones.' },
  { title: 'Learning Culture', desc: 'We invest in growth — yours and the team\'s. Always be curious.' },
  { title: 'Open Communication', desc: 'Ideas flow freely. Every voice has value and every perspective matters.' },
  { title: 'Team Ownership', desc: 'Own your work. Take pride in what you build. Collaborate on the rest.' },
  { title: 'Innovation First', desc: 'We experiment, learn from failure, and ship things that make a difference.' },
  { title: 'Flexible Contribution', desc: 'Contribute on your own schedule. We care about outcomes, not hours.' },
];

export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Solutions', href: '#solutions' },
  { label: 'Ecosystem', href: '#techstack' },
  { label: 'Projects', href: '#projects' },
  { label: 'Careers', href: '#careers' },
  { label: 'Contact', href: '#contact' },
];

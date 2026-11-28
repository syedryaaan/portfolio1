import { profile } from './profile.js';

export const education = {
    institution: 'Hi-Tech Institute of Engineering & Technology (Mirai School of Technology)',
    degree: 'Bachelor of Technology (B.Tech) - Computer Science and Engineering',
    duration: '2025 – 2029',
    location: 'Ghaziabad, Uttar Pradesh',
};

export const skillGroups = {
    'Programming Languages': ['C++', 'Python', 'JavaScript'],
    'Frontend Development': ['HTML5', 'CSS3', 'React.js', 'Redux', 'Vite'],
    'Backend Development': ['Node.js', 'Express.js', 'REST APIs'],
    'Databases': ['MongoDB', 'Mongoose', 'ChromaDB'],
    'Generative AI & LLMs': ['Generative AI', 'Large Language Models (LLMs)', 'Prompt Engineering'],
    'AI Engineering': ['Retrieval-Augmented Generation (RAG)', 'LangChain', 'Embeddings', 'Vector Search', 'Document Processing'],
    'Emerging AI Concepts': ['Agentic AI', 'AI Agents', 'Intelligent Automation'],
    'Developer Tools & Core': ['Git', 'GitHub', 'VS Code', 'Postman', 'Data Structures & Algorithms (DSA)', 'OOP'],
};

export const ABOUT_OVERLAY = {
    id: 'about-me-sheet',
    layout: 'about_sheet',
    title: 'About Me',
    platformConfig: { label: `${profile.name} • ${profile.aboutMe.school}`, color: '#1a1a1a', icon: '✦' },
    about: profile.aboutMe,
    education,
};

export const TOOLS_OVERLAY = {
    id: 'tools-stack-sheet',
    layout: 'tools_grid',
    title: 'Tools & Tech Stack',
    platformConfig: { label: 'LANGUAGES • FULL-STACK • AI • TOOLS', color: '#1a1a1a', icon: '⚙' },
    groups: Object.entries(skillGroups).map(([category, tools]) => ({ category, tools })),
};

export const RESUME_OVERLAY = {
    id: 'resume-sheet',
    layout: 'resume_sheet',
    title: 'Resume',
    platformConfig: { label: `${profile.name} • CURRICULUM VITAE`, color: '#1a1a1a', icon: '📄' },
    pdfUrl: profile.resume,
    languages: profile.languages,
    pages: [
        { label: 'Page 1 of 2', image: '/textures/about/resume-page-1.webp', aspectRatio: '1447 / 2048' },
        { label: 'Page 2 of 2', image: '/textures/about/resume-page-2.webp', aspectRatio: '1447 / 2048' },
    ],
};

export const FALLBACK_PROJECTS = [
    {
        id: 'nexastore',
        title: 'NexaStore - MERN E-Commerce Platform',
        shortTitle: 'NexaStore',
        front: '/textures/gallery/project-01.webp',
        painted: '/textures/gallery/project-01_painted.webp',
        url: 'https://project1-3-6551.onrender.com/',
        repoUrl: 'https://github.com/syedryaaan/project1',
        description: 'Extended ProShop with product discovery, filters, reviews, wishlists, role-based access, PayPal checkout and order management.',
        highlights: [
            'Customized and extended a full-stack MERN e-commerce application based on the ProShop foundation.',
            'Built storefront, shopping cart, user authentication and admin workflows with React, Redux, Node.js, Express.js and MongoDB.',
            'Integrated product discovery, filtering, reviews, wishlist, JWT role-based access, PayPal checkout and order management.',
        ],
        technologies: ['React', 'Redux', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'PayPal API'],
        techStack: [],
    },
    {
        id: 'xshostel',
        title: 'XSHostel - Campus Hostel Management System',
        shortTitle: 'XSHostel',
        front: '/textures/gallery/project-02.webp',
        painted: '/textures/gallery/project-02_painted.webp',
        url: 'https://frontend-pqqnfekra-syed-rayyans-projects.vercel.app/',
        role: 'Full-Stack Developer & Team Leader',
        description: 'Leading a four-member team building hostel operations software. Coordinating code reviews and contributing REST APIs, frontend modules and database integration.',
        highlights: [
            'Leading a four-member team developing a campus hostel management application using React.js, Node.js, Express.js and MongoDB.',
            'Coordinating development, repository workflows, code reviews, Git branches and pull requests via GitHub.',
            'Contributing backend REST APIs, frontend modules and database integration for hostel operations.',
        ],
        technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Git', 'GitHub'],
        techStack: [],
    },
    {
        id: 'mandimitra',
        title: 'MandiMitra - Voice-Powered Mandi Companion',
        shortTitle: 'MandiMitra',
        front: '/textures/gallery/project-03.webp',
        painted: '/textures/gallery/project-03_painted.webp',
        url: '',
        role: 'AI-Powered Product Concept',
        description: 'Designed a voice-first AI assistant concept to help small and marginal farmers record and understand crop sales in their regional language.',
        highlights: [
            'Conceptualized a voice-first AI assistant to help farmers record and understand crop-sale transactions.',
            'Designed regional-language voice interaction and structured transaction records.',
            'Focused on accessible digital record-keeping for small and marginal farmers.',
        ],
        technologies: ['Voice AI', 'Regional Language Processing', 'Structured Data'],
        techStack: [],
    },
];

export const AWARDS_DATA = {
    sotd: {
        id: 'team-leadership', title: 'Team Leadership', layout: 'certificate_grid',
        items: [{ label: 'XSHostel', date: 'Leading a four-member development team on the full-stack campus hostel management project.', image: '/textures/about/certificate-01.webp', url: '' }],
        platformConfig: { label: 'LEADERSHIP', color: '#1a1a1a', icon: '⭐' },
    },
    sotm: {
        id: 'open-source', title: 'Open Source', layout: 'certificate_grid',
        items: [
            { label: 'Axios', date: 'Improved nested URL-encoded Buffer path handling and contributed a fix with supporting test coverage via pull request.', image: '/textures/about/certificate-02.webp', url: '' },
            { label: 'ShopSphere', date: 'Contributed toast notifications and theme-toggle functionality with React.js and Vite.', image: '/textures/about/certificate-03.webp', url: '' },
        ],
        platformConfig: { label: 'CONTRIBUTIONS', color: '#1a1a1a', icon: '✦' },
    },
    other: {
        id: 'education', title: 'Education', layout: 'certificate_grid',
        items: [{ label: education.institution, date: [education.degree, education.duration, education.location].join(' · '), image: '/textures/about/certificate-04.webp', url: '' }],
        platformConfig: { label: 'EDUCATION', color: '#1a1a1a', icon: '🎓' },
    },
};

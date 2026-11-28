/**
 * Studio Content Data
 * 
 * This file contains all content items for the Studio monitor tower.
 * Each item will be displayed on a monitor in the tower.
 * 
 * Platforms: 'youtube', 'blog', 'tiktok'
 */

export const PLATFORM_CONFIG = {
    youtube: {
        color: '#FF0000',
        accentColor: '#cc0000',
        icon: '▶',
        label: 'YouTube',
        shape: 'tv', // Wide CRT style
    },
    blog: {
        color: '#4A90D9',
        accentColor: '#2d6cb5',
        icon: '📝',
        label: 'Blog',
        shape: 'monitor', // Thin desktop monitor
    },
    tiktok: {
        color: '#00F2EA',
        accentColor: '#FF0050',
        icon: '🎵',
        label: 'TikTok',
        shape: 'phone', // Vertical phone
    },
    instagram: {
        color: '#E1306C',
        accentColor: '#C13584',
        icon: '📷',
        label: 'Instagram',
        shape: 'phone',
    },
    x: {
        color: '#000000',
        accentColor: '#14171A',
        icon: '𝕏',
        label: 'X (Twitter)',
        shape: 'monitor',
    },
    linkedin: {
        color: '#0077B5',
        accentColor: '#005E93',
        icon: 'in',
        label: 'LinkedIn',
        shape: 'monitor',
    },
    codrops: {
        color: '#0099FF',
        accentColor: '#0077CC',
        icon: '💧',
        label: 'Codrops',
        shape: 'monitor',
    },
};

export const CONTENT_DATA = [
    {
        id: 'axios', platform: 'Open Source', device: 'tv', title: 'Axios',
        description: 'Improved nested URL-encoded Buffer path handling and contributed a fix with supporting test coverage via pull request.',
        frontTexture: '/textures/studio/tv-sample-01.webp',
        paintedFrontTexture: '/textures/studio/tv-sample-01_painted.webp',
        thumbnail: null, date: '', url: '',
    },
    {
        id: 'shopsphere', platform: 'Open Source', device: 'monitor', title: 'ShopSphere',
        description: 'Contributed frontend improvements, including toast notifications and theme-toggle functionality, using React.js and Vite.',
        frontTexture: '/textures/studio/monitor-sample.webp',
        paintedFrontTexture: '/textures/studio/monitor-sample_painted.webp',
        thumbnail: null, date: '', url: '',
    },
    {
        id: 'mongodb-crud-certificate', platform: 'Certification', device: 'monitor', title: 'CRUD Operations in MongoDB',
        description: 'Proof of completion awarded by MongoDB, Inc. for completing CRUD Operations in MongoDB, verified via Credly.',
        frontTexture: '/textures/studio/mongodb-cert.webp',
        paintedFrontTexture: '/textures/studio/mongodb-cert_painted.webp',
        thumbnail: null, date: 'Jun 21, 2026', url: 'https://www.credly.com/badges/10d34d9c-baf7-418e-9908-658848716898',
    },
    {
        id: 'mongodb-crud-badge', platform: 'Skill Badge', device: 'phone', title: 'MongoDB Skill: CRUD Operations',
        description: 'Official MongoDB Skill badge earned on Credly for demonstrating CRUD operations in MongoDB.',
        frontTexture: '/textures/studio/mongodb-badge.webp',
        paintedFrontTexture: '/textures/studio/mongodb-badge_painted.webp',
        thumbnail: null, date: 'Jun 21, 2026', url: 'https://www.credly.com/badges/10d34d9c-baf7-418e-9908-658848716898',
    },
    {
        id: 'tata-imagination-2026', platform: 'Certification', device: 'monitor', title: 'Tata Imagination Challenge 2026',
        description: 'Certificate of Participation awarded by Tata Group (via Unstop) for participating in the Tata Quiz of Tata Imagination Challenge 2026.',
        frontTexture: '/textures/studio/tata-imagination-cert.webp',
        paintedFrontTexture: '/textures/studio/tata-imagination-cert_painted.webp',
        thumbnail: null, date: '2026', url: 'https://unstop.com/certificate-preview/1966270a-dbe7-4a57-9ba2-aa68867c35ce',
    },
    {
        id: 'taskuary-pr-184', platform: 'Open Source', device: 'tv', title: 'Taskuary · PR #184',
        description: 'Merged fix(a11y) pull request in ldbumble/taskuary making the loose verdict disclosure keyboard accessible (#160) with test coverage in LearnedView.',
        frontTexture: '/textures/studio/taskuary-pr-184.webp',
        paintedFrontTexture: '/textures/studio/taskuary-pr-184_painted.webp',
        thumbnail: null, date: 'Oct 12, 2026', url: 'https://github.com/ldbumble/taskuary/pull/184',
    },
    {
        id: 'taskuary-pr-187', platform: 'Open Source', device: 'phone', title: 'Taskuary · PR #187',
        description: 'Merged docs pull request in ldbumble/taskuary correcting settings references in the assistant and reports guides and rebuilding static documentation.',
        frontTexture: '/textures/studio/taskuary-pr-187.webp',
        paintedFrontTexture: '/textures/studio/taskuary-pr-187_painted.webp',
        thumbnail: null, date: 'Oct 13, 2026', url: 'https://github.com/ldbumble/taskuary/pull/187',
    },
    {
        id: 'leetcode-100-days-2026', platform: 'Achievement Badge', device: 'phone', title: 'LeetCode 100 Days Badge 2026',
        description: 'Earned the LeetCode 100 Days Badge 2026 for solving algorithmic problems 100+ days in 2026.',
        frontTexture: '/textures/studio/leetcode-100.webp',
        paintedFrontTexture: '/textures/studio/leetcode-100_painted.webp',
        thumbnail: null, date: '2026', url: 'https://leetcode.com/u/SYEDRAYYAN_1122',
    },
    {
        id: 'hackerrank-frontend-react', platform: 'Certification', device: 'monitor', title: 'Frontend Developer (React)',
        description: 'HackerRank Certificate of Accomplishment for passing the Frontend Developer (React) role certification test (ID: D60DB00C4934).',
        frontTexture: '/textures/studio/hackerrank-react-cert.webp',
        paintedFrontTexture: '/textures/studio/hackerrank-react-cert_painted.webp',
        thumbnail: null, date: 'Nov 28, 2026', url: 'https://www.hackerrank.com/certificates/d60db00c4934',
    },
];

// Helper to get content by platform
export const getContentByPlatform = (platform) => {
    if (platform === 'all') return CONTENT_DATA;
    return CONTENT_DATA.filter(item => item.platform === platform);
};

// Get latest content (for "On Air" indicator)
export const getLatestContent = () => {
    return [...CONTENT_DATA].sort((a, b) => new Date(b.date) - new Date(a.date))[0];
};

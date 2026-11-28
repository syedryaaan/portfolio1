import { createClient } from '@sanity/client';

import { readFileSync } from 'node:fs';
import { FALLBACK_PROJECTS, skillGroups } from './src/config/portfolioContent.js';
import { CONTENT_DATA } from './src/components/canvas/rooms/Studio/contentData.js';
import { profile } from './src/config/profile.js';

const defaultTitle = `${profile.name} | ${profile.role}`;

// Tech stack filename -> human-readable name mapping for JSON-LD
const TECH_STACK_NAMES = {
    'reactlogo.webp': 'React',
    'htmllogo.webp': 'HTML',
    'csslogo.webp': 'CSS',
    'jslogo.webp': 'JavaScript',
    'tailwindlogo.webp': 'Tailwind CSS',
    'firebaselogo.webp': 'Firebase',
    'netlifylogo.webp': 'Netlify',
    'wordpresslogo.webp': 'WordPress',
    'elementorlogo.webp': 'Elementor',
    'phplogo.webp': 'PHP',
};

/**
 * Helper to ensure dates are in ISO-8601 format with timezone for SEO.
 */
function formatIsoDate(dateString) {
    if (!dateString) return undefined;
    if (dateString.includes('T')) return dateString; // Already has time/timezone
    return `${dateString}T12:00:00Z`; // Default to noon UTC
}

/**
 * Build dynamic JSON-LD structured data from Sanity content.
 * This generates schema.org entities that AI search engines (Google AI Overviews,
 * Perplexity, Gemini) use to understand and cite content in their answers.
 */
function buildJsonLd(globalInfo, projects, studio, awards, faqList, siteUrl) {
    const graph = [];

    // --- 1. Person: Central node of the Knowledge Graph ---
    const person = {
        '@type': 'Person',
        '@id': `${siteUrl}/#person`,
        name: profile.name,
        url: siteUrl || '/',
        jobTitle: profile.role,
        affiliation: {
            '@type': 'EducationalOrganization',
            name: profile.aboutMe.school,
        },
        description: globalInfo?.aboutMe || profile.bio,
        knowsAbout: Object.values(skillGroups).flat(),
        sameAs: [
            globalInfo?.linkedinUrl,
            globalInfo?.githubUrl,
            globalInfo?.instagramUrl,
            globalInfo?.xUrl,
            globalInfo?.tiktokUrl,
            globalInfo?.youtubeUrl,
            profile.socials.leetcode,
            profile.socials.codeforces,
            profile.socials.codechef,
        ].filter(Boolean)
    };
    graph.push(person);

    // --- 2. WebSite ---
    const website = {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl || '/',
        name: globalInfo?.siteTitle || defaultTitle,
        description: globalInfo?.siteDescription || profile.bio,
        publisher: { '@id': `${siteUrl}/#person` }
    };
    graph.push(website);

    // --- 3. ProfilePage ---
    const profilePage = {
        '@type': 'ProfilePage',
        '@id': `${siteUrl}/#profilepage`,
        url: siteUrl || '/',
        mainEntity: { '@id': `${siteUrl}/#person` },
        about: { '@id': `${siteUrl}/#person` }
    };
    graph.push(profilePage);

    // --- 4. FAQPage (GEO & AI search engine optimizer) ---
    if (faqList && faqList.length > 0) {
        const faqPage = {
            '@type': 'FAQPage',
            '@id': `${siteUrl}/#faq`,
            mainEntity: faqList.map(item => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: item.answer
                }
            }))
        };
        graph.push(faqPage);
    }

    // --- 5. ItemList: Portfolio Projects (Google rich results for lists) ---
    if (projects && projects.length > 0) {
        graph.push({
            '@type': 'ItemList',
            '@id': `${siteUrl}/#projectslist`,
            name: `Portfolio projects by ${profile.name}`,
            description: 'Selected portfolio projects.',
            numberOfItems: projects.length,
            itemListElement: projects.map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                item: {
                    '@type': 'CreativeWork',
                    name: p.seoTitle || p.title,
                    description: p.seoDescription || p.description || '',
                    url: p.url || undefined,
                    creator: { '@id': `${siteUrl}/#person` },
                    ...(p.techStack && p.techStack.length > 0 ? {
                        keywords: p.techStack.map(t => TECH_STACK_NAMES[t.split('/').pop()] || t).join(', ')
                    } : {}),
                }
            }))
        });

        // Individual CreativeWork entries for each project (richer detail)
        projects.forEach(p => {
            const projectSlug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            graph.push({
                '@type': 'CreativeWork',
                '@id': `${siteUrl}/#project-${projectSlug}`,
                name: p.seoTitle || p.title,
                description: p.seoDescription || p.description || '',
                url: p.url || undefined,
                creator: { '@id': `${siteUrl}/#person` },
                ...(p.techStack && p.techStack.length > 0 ? {
                    keywords: p.techStack.map(t => TECH_STACK_NAMES[t.split('/').pop()] || t).join(', ')
                } : {}),
            });
        });
    }

    // --- 6. Studio Content (YouTube -> VideoObject, Blog -> Article, TikTok -> VideoObject) ---
    if (studio && studio.length > 0) {
        studio.forEach((s, idx) => {
            const studioSlug = `studio-item-${idx}`;
            if (s.platform === 'youtube') {
                let embedUrl = undefined;
                if (s.url) {
                    const ytMatch = s.url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^"&?/\s]{11})/);
                    if (ytMatch && ytMatch[1]) {
                        embedUrl = `https://www.youtube.com/embed/${ytMatch[1]}`;
                    }
                }

                graph.push({
                    '@type': 'VideoObject',
                    '@id': `${siteUrl}/#${studioSlug}`,
                    name: s.seoTitle || s.title,
                    description: s.seoDescription || s.description || '',
                    url: s.url || undefined,
                    contentUrl: s.url || undefined,
                    ...(embedUrl ? { embedUrl } : {}),
                    thumbnailUrl: s.thumbnailUrl || `${siteUrl}/og-image.webp`,
                    ...(s.duration ? { duration: `PT${s.duration.replace(':', 'M')}S` } : {}),
                    ...(s.date ? { uploadDate: formatIsoDate(s.date) } : {}),
                    ...(s.views ? { interactionStatistic: { '@type': 'InteractionCounter', interactionType: 'https://schema.org/WatchAction', userInteractionCount: s.views } } : {}),
                    author: { '@id': `${siteUrl}/#person` },
                });
            } else if (s.platform === 'blog') {
                graph.push({
                    '@type': 'Article',
                    '@id': `${siteUrl}/#${studioSlug}`,
                    headline: s.seoTitle || s.title,
                    description: s.seoDescription || s.description || '',
                    url: s.url || undefined,
                    image: s.thumbnailUrl || `${siteUrl}/og-image.webp`,
                    ...(s.date ? { datePublished: formatIsoDate(s.date) } : {}),
                    ...(s.readTime ? { timeRequired: `PT${s.readTime.replace(' min', '')}M` } : {}),
                    author: { '@id': `${siteUrl}/#person` },
                });
            } else if (s.platform === 'tiktok') {
                graph.push({
                    '@type': 'VideoObject',
                    '@id': `${siteUrl}/#${studioSlug}`,
                    name: s.seoTitle || s.title,
                    description: s.seoDescription || s.description || '',
                    url: s.url || undefined,
                    contentUrl: s.url || undefined,
                    thumbnailUrl: s.thumbnailUrl || `${siteUrl}/og-image.webp`,
                    ...(s.date ? { uploadDate: formatIsoDate(s.date) } : {}),
                    ...(s.views ? { interactionStatistic: { '@type': 'InteractionCounter', interactionType: 'https://schema.org/WatchAction', userInteractionCount: s.views } } : {}),
                    ...(s.likes ? { aggregateRating: { '@type': 'AggregateRating', ratingCount: s.likes } } : {}),
                    author: { '@id': `${siteUrl}/#person` },
                });
            } else if (s.platform === 'instagram' || s.platform === 'x' || s.platform === 'linkedin') {
                graph.push({
                    '@type': 'SocialMediaPosting',
                    '@id': `${siteUrl}/#${studioSlug}`,
                    headline: s.seoTitle || s.title,
                    description: s.seoDescription || s.description || '',
                    url: s.url || undefined,
                    image: s.thumbnailUrl || `${siteUrl}/og-image.webp`,
                    ...(s.date ? { datePublished: formatIsoDate(s.date) } : {}),
                    ...(s.likes ? { interactionStatistic: { '@type': 'InteractionCounter', interactionType: 'https://schema.org/LikeAction', userInteractionCount: s.likes } } : {}),
                    author: { '@id': `${siteUrl}/#person` },
                });
            } else if (s.platform === 'codrops') {
                graph.push({
                    '@type': 'Article',
                    '@id': `${siteUrl}/#${studioSlug}`,
                    headline: s.seoTitle || s.title,
                    description: s.seoDescription || s.description || '',
                    url: s.url || undefined,
                    image: s.thumbnailUrl || `${siteUrl}/og-image.webp`,
                    ...(s.date ? { datePublished: formatIsoDate(s.date) } : {}),
                    author: { '@id': `${siteUrl}/#person` },
                });
            }
        });
    }

    // --- 7. Awards as schema.org Award/CreativeWork ---
    if (awards && awards.length > 0) {
        const categoryLabels = { sotd: 'Site of the Day', sotm: 'Site of the Month', other: 'Honorable Mention' };
        graph.push({
            '@type': 'ItemList',
            '@id': `${siteUrl}/#awardslist`,
            name: `Awards and certificates for ${profile.name}`,
            numberOfItems: awards.length,
            itemListElement: awards.map((a, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                item: {
                    '@type': 'CreativeWork',
                    name: `${categoryLabels[a.category] || a.category} — ${a.seoTitle || a.title}`,
                    ...(a.date ? { dateCreated: formatIsoDate(a.date) } : {}),
                    url: a.url || undefined,
                    description: a.seoDescription || undefined,
                    award: categoryLabels[a.category] || a.category,
                    creator: { '@id': `${siteUrl}/#person` },
                }
            }))
        });
    }

    return {
        '@context': 'https://schema.org',
        '@graph': graph
    };
}

// Helper to generate the llms.txt content in clean Markdown
function buildLlmsTxt(globalInfo, projects, studio, awards, faqList) {
    const siteTitle = globalInfo?.siteTitle || defaultTitle;
    const siteDescription = globalInfo?.siteDescription || profile.bio;
    const aboutMe = globalInfo?.aboutMe || profile.bio;

    const link = (label, url) => url ? `[${label}](${url})` : label;
    let content = `# ${siteTitle}\n`;
    content += `> ${siteDescription}\n\n`;

    content += `## Biography / About Me\n`;
    if (globalInfo?.aboutMe && globalInfo.aboutMe !== profile.bio) {
        content += `${aboutMe}\n\n`;
    } else {
        content += `${profile.aboutMe.paragraphs.join('\n\n')}\n\n`;
        content += `### ${profile.aboutMe.drivesTitle}\n`;
        profile.aboutMe.drives.forEach((d) => {
            content += `- ${d}\n`;
        });
        content += `\n**My Goal:** ${profile.aboutMe.goal}\n\n`;
        content += `*${profile.aboutMe.motto}*\n\n`;
    }

    content += `## Tools & Tech Stack\n`;
    Object.entries(skillGroups).forEach(([group, tools]) => {
        content += `- **${group}:** ${tools.join(', ')}\n`;
    });
    content += `- **Languages:** ${profile.languages.join(', ')}\n`;
    content += `- ${link('Resume (PDF)', profile.resume)}: Full 2-page CV for ${profile.name}\n\n`;

    if (projects && projects.length > 0) {
        content += `## Selected Portfolio Projects\n`;
        projects.forEach(p => {
            const tech = p.techStack?.length ? ` (Tech: ${p.techStack.map(t => TECH_STACK_NAMES[t.split('/').pop()] || t).join(', ')})` : '';
            content += `- ${link(p.seoTitle || p.title, p.url)}: ${p.seoDescription || p.description || ''}${tech}\n`;
        });
        content += `\n`;
    }

    if (studio && studio.length > 0) {
        content += `## Certificates & Contributions\n`;
        studio.forEach(s => {
            content += `- ${link(`${s.seoTitle || s.title} (${s.platform})`, s.url)}: ${s.seoDescription || s.description || ''}\n`;
        });
        content += `\n`;
    }

    if (awards && awards.length > 0) {
        content += `## Design Awards & Achievements\n`;
        const categoryLabels = { sotd: 'Site of the Day', sotm: 'Site of the Month', other: 'Honorable Mention' };
        awards.forEach(a => {
            const category = categoryLabels[a.category] || a.category;
            content += `- **${category}** — ${link(a.seoTitle || a.title, a.url)}: Awarded on ${a.date || 'unknown'}. ${a.seoDescription || ''}\n`;
        });
        content += `\n`;
    }

    if (faqList && faqList.length > 0) {
        content += `## Frequently Asked Questions (FAQ)\n`;
        faqList.forEach(item => {
            content += `- **${item.question}**\n`;
            content += `  ${item.answer.replace(/\n/g, '\n  ')}\n`;
        });
    }

    return content;
}

export function generateSeoHtml() {
    let sanityClient;
    let siteUrl = '';
    let cachedLlmsContent = '';

    async function getData() {
        const localInfo = {
            siteTitle: defaultTitle,
            siteDescription: profile.bio,
            aboutMe: profile.bio,
            githubUrl: profile.socials.github,
            linkedinUrl: profile.socials.linkedin,
            instagramUrl: profile.socials.instagram,
        };
        if (!sanityClient) return [localInfo, FALLBACK_PROJECTS, CONTENT_DATA, [], []];
        const [info, projects, studio, awards, faqList] = await Promise.all([
            sanityClient.fetch(`*[_id == "globalInfo"][0]`),
            sanityClient.fetch(`*[_type == "galleryProject"]`),
            sanityClient.fetch(`*[_type == "studioItem"] { ..., "thumbnailUrl": frontTexture.asset->url }`),
            sanityClient.fetch(`*[_type == "awardCertificate"]`),
            sanityClient.fetch(`*[_type == "faq"]`)
        ]);
        return [{ ...localInfo, ...info }, projects?.length ? projects : FALLBACK_PROJECTS, studio?.length ? studio : CONTENT_DATA, awards, faqList];
    }

    async function getLlmsContent() {
        if (!cachedLlmsContent) {
            try {
                cachedLlmsContent = buildLlmsTxt(...await getData());
            } catch (e) {
                console.error('SEO Plugin Error: Failed to fetch Sanity data for llms.txt', e);
                cachedLlmsContent = `# ${defaultTitle}\n> ${profile.bio}\n`;
            }
        }
        return cachedLlmsContent;
    }

    return {
        name: 'sanity-seo-plugin',
        configResolved({ env }) {
            siteUrl = env.VITE_SITE_URL ? new URL(env.VITE_SITE_URL).origin : '';
            if (env.VITE_SANITY_PROJECT_ID) {
                sanityClient = createClient({
                    projectId: env.VITE_SANITY_PROJECT_ID,
                    dataset: env.VITE_SANITY_DATASET || 'production',
                    useCdn: true,
                    apiVersion: '2024-03-01',
                });
            }
        },

        // Serve llms.txt in local development mode
        configureServer(server) {
            server.middlewares.use(async (req, res, next) => {
                if (req.url === '/llms.txt') {
                    const content = await getLlmsContent();
                    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                    res.end(content);
                } else {
                    next();
                }
            });
        },

        // This hook runs when Vite generates or serves index.html
        async transformIndexHtml(html) {
            try {
                const [globalInfo, projects, studio, awards, faqList] = await getData();

                // Fallback values if globalInfo is not yet created in Sanity
                const siteTitle = globalInfo?.siteTitle || defaultTitle;
                const siteDescription = globalInfo?.siteDescription || profile.bio;
                const aboutMe = globalInfo?.aboutMe || profile.bio;

                // Cache llms.txt content for later bundle emission
                cachedLlmsContent = buildLlmsTxt(globalInfo, projects, studio, awards, faqList);

                // ====== PART 1: Build the semantic HTML string ======
                let seoHtml = `\n<div id="seo-content" class="sr-only-seo">\n`;
                
                seoHtml += `  <header>\n`;
                seoHtml += `    <h1>${siteTitle}</h1>\n`;
                seoHtml += `    <p>${siteDescription}</p>\n`;
                seoHtml += `  </header>\n`;

                seoHtml += `  <section id="about">\n`;
                seoHtml += `    <h2>About Me</h2>\n`;
                if (globalInfo?.aboutMe && globalInfo.aboutMe !== profile.bio) {
                    seoHtml += `    <p>${aboutMe}</p>\n`;
                } else {
                    profile.aboutMe.paragraphs.forEach((p) => {
                        seoHtml += `    <p>${p}</p>\n`;
                    });
                    seoHtml += `    <h3>${profile.aboutMe.drivesTitle}</h3>\n    <ul>\n`;
                    profile.aboutMe.drives.forEach((d) => {
                        seoHtml += `      <li>${d}</li>\n`;
                    });
                    seoHtml += `    </ul>\n`;
                    seoHtml += `    <p><strong>My Goal:</strong> ${profile.aboutMe.goal}</p>\n`;
                    seoHtml += `    <p><em>${profile.aboutMe.motto}</em></p>\n`;
                }
                seoHtml += `    <h3>Tools &amp; Tech Stack</h3>\n    <ul>\n`;
                Object.entries(skillGroups).forEach(([group, tools]) => {
                    seoHtml += `      <li><strong>${group}:</strong> ${tools.join(', ')}</li>\n`;
                });
                seoHtml += `    </ul>\n`;
                seoHtml += `    <p>Languages: ${profile.languages.join(', ')} · <a href="${profile.resume}">Resume (PDF)</a></p>\n`;
                if (globalInfo?.githubUrl) seoHtml += `    <a href="${globalInfo.githubUrl}">GitHub</a>\n`;
                if (globalInfo?.linkedinUrl) seoHtml += `    <a href="${globalInfo.linkedinUrl}">LinkedIn</a>\n`;
                seoHtml += `  </section>\n`;

                if (projects && projects.length > 0) {
                    seoHtml += `  <section id="projects">\n    <h2>Projects</h2>\n    <ul>\n`;
                    projects.forEach(p => {
                        seoHtml += `      <li>\n        <h3>${p.seoTitle || p.title}</h3>\n        <p>${p.seoDescription || p.description || ''}</p>\n        ${p.url ? `<a href="${p.url}">Visit ${p.seoTitle || p.title}</a>\n` : ''}      </li>\n`;
                    });
                    seoHtml += `    </ul>\n  </section>\n`;
                }

                if (studio && studio.length > 0) {
                    seoHtml += `  <section id="certificates">\n    <h2>Certificates &amp; Contributions</h2>\n    <ul>\n`;
                    studio.forEach(s => {
                        seoHtml += `      <li>\n        <h3>${s.seoTitle || s.title} (${s.platform})</h3>\n        <p>${s.seoDescription || s.description || ''}</p>\n        ${s.url ? `<a href="${s.url}">View Content</a>\n` : ''}      </li>\n`;
                    });
                    seoHtml += `    </ul>\n  </section>\n`;
                }

                if (awards && awards.length > 0) {
                    seoHtml += `  <section id="awards">\n    <h2>Awards & Certificates</h2>\n    <ul>\n`;
                    awards.forEach(a => {
                        seoHtml += `      <li>\n        <h3>${a.seoTitle || a.title}</h3>\n        <p>${a.category} - ${a.date}</p>\n        <p>${a.seoDescription || ''}</p>\n        ${a.url ? `<a href="${a.url}">Link</a>\n` : ''}      </li>\n`;
                    });
                    seoHtml += `    </ul>\n  </section>\n`;
                }

                // FAQ Section (GEO/AI search optimizer fallback)
                if (faqList && faqList.length > 0) {
                    seoHtml += `  <section id="faq">\n`;
                    seoHtml += `    <h2>Frequently Asked Questions (FAQ)</h2>\n`;
                    faqList.forEach(item => {
                        seoHtml += `    <article>\n`;
                        seoHtml += `      <h3>${item.question}</h3>\n`;
                        seoHtml += `      <p>${item.answer}</p>\n`;
                        seoHtml += `    </article>\n`;
                    });
                    seoHtml += `  </section>\n`;
                }

                seoHtml += `</div>\n`;

                // ====== PART 2: Build dynamic JSON-LD ======
                const jsonLdSchemas = buildJsonLd(globalInfo, projects, studio, awards, faqList, siteUrl);
                const jsonLdScript = `\n  <!-- Dynamic Structured Data (JSON-LD) — generated from Sanity at build time -->\n  <script type="application/ld+json">\n${JSON.stringify(jsonLdSchemas, null, 2)}\n  </script>\n`;

                // ====== PART 3: Transform HTML ======
                // Update the <title> tag
                let transformedHtml = html.replace(
                    /<title>(.*?)<\/title>/,
                    `<title>${siteTitle}</title>`
                );
                
                transformedHtml = transformedHtml
                    .replace('<meta name="author" content="Your Name"', `<meta name="author" content="${profile.name}"`)
                    .replace('content="Your Name Portfolio"', `content="${profile.name} Portfolio"`);
                if (siteUrl) {
                    transformedHtml = transformedHtml
                        .replace('rel="canonical" href="/"', `rel="canonical" href="${siteUrl}/"`)
                        .replace('property="og:url" content="/"', `property="og:url" content="${siteUrl}/"`)
                        .replaceAll('content="/og-image.webp"', `content="${siteUrl}/og-image.webp"`);
                }

                // Add or replace meta description
                if (transformedHtml.includes('<meta name="description"')) {
                    transformedHtml = transformedHtml.replace(
                        /<meta name="description" content="(.*?)"\s*\/?>/,
                        `<meta name="description" content="${siteDescription}" />`
                    );
                } else {
                    transformedHtml = transformedHtml.replace(
                        '</head>',
                        `  <meta name="description" content="${siteDescription}" />\n</head>`
                    );
                }

                // Update Open Graph dynamic metadata
                transformedHtml = transformedHtml
                    .replace(
                        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
                        `<meta property="og:title" content="${siteTitle}" />`
                    )
                    .replace(
                        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
                        `<meta property="og:description" content="${siteDescription}" />`
                    );

                // Update Twitter card dynamic metadata
                transformedHtml = transformedHtml
                    .replace(
                        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
                        `<meta name="twitter:title" content="${siteTitle}" />`
                    )
                    .replace(
                        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
                        `<meta name="twitter:description" content="${siteDescription}" />`
                    );

                // Inject dynamic JSON-LD right before </head> (next to the existing static one)
                transformedHtml = transformedHtml.replace('</head>', `${jsonLdScript}</head>`);

                // Replace the static placeholder with the dynamic one to prevent duplicate #seo-content and double h1s
                if (transformedHtml.includes('id="seo-content"')) {
                    transformedHtml = transformedHtml.replace(
                        /<div id="seo-content" class="sr-only-seo">[\s\S]*?<\/div>/,
                        seoHtml
                    );
                } else {
                    // Fallback injection if the template doesn't contain the static block
                    transformedHtml = transformedHtml.replace('</body>', `${seoHtml}</body>`);
                }

                return transformedHtml;
            } catch (error) {
                console.error('SEO Plugin Error: Failed to fetch Sanity data', error);
                // Return original HTML on failure so we don't break the build
                return html;
            }
        },

        // Emit llms.txt to the build output directory
        async generateBundle() {
            if (siteUrl) {
                for (const fileName of ['robots.txt', 'sitemap.xml']) {
                    const template = readFileSync(new URL(`./public/${fileName}`, import.meta.url), 'utf8');
                    this.emitFile({ type: 'asset', fileName, source: template.replaceAll('https://example.com', siteUrl) });
                }
            }
            const content = await getLlmsContent();
            this.emitFile({
                type: 'asset',
                fileName: 'llms.txt',
                source: content
            });
        }
    };
}

import { FALLBACK_PROJECTS, AWARDS_DATA, skillGroups } from '../../config/portfolioContent';
import { CONTENT_DATA } from '../canvas/rooms/Studio/contentData';
import { profile } from '../../config/profile';
import { useScene } from '../../context/SceneContext';
import { useGalleryProjects, useStudioContent, useAwards } from '../../hooks/useSanityData';
import '../../styles/ScreenReaderOverlay.scss';

/**
 * ScreenReaderOverlay — A7 Accessibility
 * 
 * Invisible HTML layer providing screen reader access to 3D canvas content.
 * Contains buttons/links matching interactive 3D elements (doors, rooms).
 * Visually hidden via .sr-only but fully accessible to assistive tech.
 */
const ScreenReaderOverlay = () => {
    const { hasEntered, isInRoom, currentRoom, teleportTo, requestExit } = useScene();
    
    // Pobieranie danych do wygenerowania niewidocznego HTML-a dla SEO / robotów
    const projects = useGalleryProjects() || FALLBACK_PROJECTS;
    const studio = useStudioContent() || CONTENT_DATA;
    const awards = useAwards() || AWARDS_DATA;

    return (
        <div className="sr-overlay" role="complementary" aria-label="Accessible navigation for 3D portfolio">
            {/* Skip to content link */}
            <a href="#sr-main-nav" className="sr-only sr-focusable">
                Skip to accessible navigation
            </a>

            {/* Main accessible navigation */}
            <nav id="sr-main-nav" className="sr-only" aria-label="Portfolio rooms">
                <h1>{profile.name} — {profile.role} Portfolio</h1>
                <h2>Portfolio Navigation</h2>

                {!hasEntered && (
                    <p>Welcome to the interactive 3D portfolio. Click or press Enter on the doors to enter.</p>
                )}

                {hasEntered && !isInRoom && (
                    <>
                        <p>You are in the corridor. Choose a room to explore:</p>
                        <ul>
                            <li>
                                <button onClick={() => teleportTo('about')} type="button">
                                    About — My story, skills, and journey
                                </button>
                            </li>
                            <li>
                                <button onClick={() => teleportTo('gallery')} type="button">
                                    The Gallery — My projects and work
                                </button>
                            </li>
                            <li>
                                <button onClick={() => teleportTo('contact')} type="button">
                                    Contact — Get in touch with me
                                </button>
                            </li>
                            <li>
                                <button onClick={() => teleportTo('studio')} type="button">
                                    Certificates — Certifications, badges, and contributions
                                </button>
                            </li>
                        </ul>
                    </>
                )}

                {hasEntered && isInRoom && (
                    <>
                        <p>
                            You are in the {currentRoom === 'about' ? 'About' :
                                currentRoom === 'gallery' ? 'Gallery' :
                                    currentRoom === 'contact' ? 'Contact' :
                                        currentRoom === 'studio' ? 'Certificates' : currentRoom} room.
                        </p>
                        <button onClick={requestExit} type="button">
                            Go back to corridor
                        </button>

                        {/* Room-specific content descriptions */}
                        {currentRoom === 'about' && (
                            <div aria-label="About room content">
                                <h3>About Me</h3>
                                {profile.aboutMe.paragraphs.map((paragraph, idx) => (
                                    <p key={idx}>{paragraph}</p>
                                ))}
                                <h4>{profile.aboutMe.drivesTitle}</h4>
                                <ul>
                                    {profile.aboutMe.drives.map((drive, idx) => (
                                        <li key={idx}>{drive}</li>
                                    ))}
                                </ul>
                                <p><strong>My Goal:</strong> {profile.aboutMe.goal}</p>
                                <p><em>{profile.aboutMe.motto}</em></p>
                                <p>Languages: {profile.languages.join(', ')} · <a href={profile.resume}>View / Download Resume (PDF)</a></p>
                                <h4>Tools &amp; Technical Skills</h4>
                                <ul>{Object.entries(skillGroups).map(([group, skills]) => (
                                    <li key={group}>{group} — {skills.join(', ')}</li>
                                ))}</ul>
                                
                                {awards && (
                                    <section>
                                        <h4>Leadership, Contributions and Education</h4>
                                        <ul>
                                            {awards.sotd && awards.sotd.items && awards.sotd.items.map((a, i) => (
                                                <li key={i}>{a.label} - {a.date} {a.url && <a href={a.url}>View</a>}</li>
                                            ))}
                                            {awards.sotm && awards.sotm.items && awards.sotm.items.map((a, i) => (
                                                <li key={i}>{a.label} - {a.date} {a.url && <a href={a.url}>View</a>}</li>
                                            ))}
                                            {awards.other && awards.other.items && awards.other.items.map((a, i) => (
                                                <li key={i}>{a.label} - {a.date} {a.url && <a href={a.url}>View</a>}</li>
                                            ))}
                                        </ul>
                                    </section>
                                )}
                            </div>
                        )}
                        {currentRoom === 'gallery' && (
                            <div aria-label="Gallery room content">
                                <h3>My Projects</h3>
                                <p>Browse through my portfolio projects displayed on paper cards. Click on a project card to see details and visit the live site.</p>
                                
                                {projects && projects.length > 0 && (
                                    <ul>
                                        {projects.map((p, i) => (
                                            <li key={i}>
                                                <h4>{p.title}</h4>
                                                <p>{p.role}</p>
                                                <p>{p.description}</p>
                                                {p.highlights && <ul>{p.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>}
                                                {p.technologies && <p>{p.technologies.join(', ')}</p>}
                                                {p.url ? <a href={p.url}>Visit {p.title}</a> : <span aria-disabled="true">Project link unavailable</span>}
                                                {p.repoUrl && <> · <a href={p.repoUrl}>Source Code</a></>}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}
                        {currentRoom === 'contact' && (
                            <div aria-label="Contact room content">
                                <h3>Contact Me</h3>
                                <p>{profile.location} · <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a></p>
                                <ul>
                                    {Object.entries(profile.socials).map(([network, url]) => (
                                        <li key={network}>{url ? <a href={url}>{network}</a> : <span aria-disabled="true">{network} (unconfigured)</span>}</li>
                                    ))}
                                </ul>
                                {profile.email ? <a href={`mailto:${profile.email}`}>Email me</a> :
                                    !import.meta.env.VITE_WEB3FORMS_KEY && <p>Contact is not configured yet.</p>}
                            </div>
                        )}
                        {currentRoom === 'studio' && (
                            <div aria-label="Certificates room content">
                                <h3>Certificates</h3>
                                <p>Explore my certificates, skill badges, and open-source contributions on rotating monitors. Click a monitor to read detailed information about each credential or contribution.</p>

                                {studio && studio.length > 0 && (
                                    <ul>
                                        {studio.map((s, i) => (
                                            <li key={i}>
                                                <h4>{s.title} ({s.platform})</h4>
                                                <p>{s.description}</p>
                                                {s.url && <a href={s.url}>View content</a>}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}

                        {/* Quick navigation to other rooms */}
                        <h3>Quick Navigation</h3>
                        <ul>
                            {currentRoom !== 'about' && (
                                <li><button onClick={() => teleportTo('about')} type="button">Go to About</button></li>
                            )}
                            {currentRoom !== 'gallery' && (
                                <li><button onClick={() => teleportTo('gallery')} type="button">Go to Gallery</button></li>
                            )}
                            {currentRoom !== 'contact' && (
                                <li><button onClick={() => teleportTo('contact')} type="button">Go to Contact</button></li>
                            )}
                            {currentRoom !== 'studio' && (
                                <li><button onClick={() => teleportTo('studio')} type="button">Go to Certificates</button></li>
                            )}
                        </ul>
                    </>
                )}
            </nav>

            {/* Live region for state changes */}
            <div aria-live="polite" aria-atomic="true" className="sr-only">
                {isInRoom && `Entered ${currentRoom} room`}
            </div>
        </div>
    );
};

export default ScreenReaderOverlay;

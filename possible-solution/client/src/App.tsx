import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  EyeOff,
  Mail,
  Pencil,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  CertificateItem,
  DEFAULT_PORTFOLIO_DATA,
  loadPortfolioData,
  PortfolioProfile,
  ProjectPortalItem,
  resetPortfolioData,
  savePortfolioData,
} from './data/portfolioData';
import { KingdomSectionId, KingdomWorld, ProjectedAnchor } from './three/KingdomWorld';
import { TopNav } from './components/TopNav';
import { FourPointStar, HeroOrbitalFlourish } from './components/CelestialOrnaments';
import { ProjectPortalModal } from './components/ProjectPortalModal';
import { CertificateModal } from './components/CertificateModal';
import { EditorTabId, PortfolioEditorModal } from './components/PortfolioEditorModal';
import {
  CertificateCard3D,
  MagneticAction,
  ProjectCard3D,
  ScrollProgressFilament,
  STUDIO_EASE,
} from './components/MotionPrimitives';

const SECTION_META: Array<{ id: KingdomSectionId; code: string; label: string }> = [
  { id: 'hero', code: '00', label: 'Overview' },
  { id: 'about', code: '01', label: 'About' },
  { id: 'skills', code: '02', label: 'Skills' },
  { id: 'work', code: '03', label: 'Projects' },
  { id: 'contact', code: '04', label: 'Contact' },
];

function renderArtifactGlyph(shape: 'octahedron' | 'torus' | 'icosahedron' | 'prism') {
  switch (shape) {
    case 'octahedron':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5 text-[#c8d6e2]" aria-hidden="true">
          <path d="M16 3L27 16L16 29L5 16L16 3Z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M5 16H27M16 3V29" stroke="#29C9E8" strokeWidth="0.9" strokeOpacity="0.85" />
        </svg>
      );
    case 'icosahedron':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5 text-[#c8d6e2]" aria-hidden="true">
          <polygon points="16,3 27,10 27,22 16,29 5,22 5,10" stroke="currentColor" strokeWidth="1.2" />
          <polygon points="16,7 23,19 9,19" stroke="#29C9E8" strokeWidth="0.9" strokeOpacity="0.9" />
        </svg>
      );
    case 'torus':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5 text-[#c8d6e2]" aria-hidden="true">
          <circle cx="16" cy="16" r="11" stroke="currentColor" strokeWidth="1.2" />
          <ellipse cx="16" cy="16" rx="11" ry="4.5" stroke="#29C9E8" strokeWidth="0.9" strokeOpacity="0.9" />
          <circle cx="16" cy="16" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5 text-[#c8d6e2]" aria-hidden="true">
          <path d="M16 3L26 25H6L16 3Z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M16 3V25" stroke="#29C9E8" strokeWidth="0.9" strokeOpacity="0.85" />
        </svg>
      );
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<KingdomWorld | null>(null);

  const skillAnchorRefs = useRef<Array<HTMLButtonElement | null>>([null, null, null, null]);
  const projectAnchorRefs = useRef<Array<HTMLButtonElement | null>>([null, null, null, null]);

  const [profile, setProfile] = useState<PortfolioProfile>(() => loadPortfolioData());
  const [activeSection, setActiveSection] = useState<KingdomSectionId>('hero');
  const [activeSkillIdx, setActiveSkillIdx] = useState<number>(0);
  const [focusedProjectIdx, setFocusedProjectIdx] = useState<number>(0);
  const [hoveredProjectIdx, setHoveredProjectIdx] = useState<number | null>(null);
  const [selectedProjectIdx, setSelectedProjectIdx] = useState<number | null>(null);
  const [showcaseTab, setShowcaseTab] = useState<'projects' | 'certificates'>('projects');
  const [selectedCertificateIdx, setSelectedCertificateIdx] = useState<number | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTabId>('profile');
  const [cinemaMode, setCinemaMode] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [profilePhotoFailed, setProfilePhotoFailed] = useState(false);

  useEffect(() => {
    setProfilePhotoFailed(false);
  }, [profile.profilePhotoUrl]);

  const openEditorOn = useCallback((tab: EditorTabId) => {
    setEditorTab(tab);
    setEditorOpen(true);
  }, []);

  const handleProjectAnchorsUpdate = useCallback(
    (skillAnchors: ProjectedAnchor[], projectAnchors: ProjectedAnchor[]) => {
      for (let i = 0; i < 4; i++) {
        const sEl = skillAnchorRefs.current[i];
        const sPos = skillAnchors[i];
        if (sEl && sPos) {
          if (sPos.visible) {
            sEl.style.transform = `translate3d(${sPos.x.toFixed(1)}px, ${sPos.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
            sEl.style.opacity = '1';
          } else {
            sEl.style.opacity = '0';
          }
        }

        const pEl = projectAnchorRefs.current[i];
        const pPos = projectAnchors[i];
        if (pEl && pPos) {
          if (pPos.visible) {
            pEl.style.transform = `translate3d(${pPos.x.toFixed(1)}px, ${pPos.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
            pEl.style.opacity = '1';
          } else {
            pEl.style.opacity = '0';
          }
        }
      }
    },
    [],
  );

  // Initialize Three.js world once (preserved React architecture)
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    try {
      const world = new KingdomWorld(mount, {
        onSelectProject: (idx) => {
          setFocusedProjectIdx(idx);
          setSelectedProjectIdx(idx);
        },
        onHoverProject: (idx) => setHoveredProjectIdx(idx),
        onSelectSkillGroup: (idx) => setActiveSkillIdx(idx),
        onProjectAnchorsUpdate: handleProjectAnchorsUpdate,
        onContextLost: () => setWebglFallback(true),
      });
      worldRef.current = world;
      return () => {
        world.dispose();
        worldRef.current = null;
      };
    } catch {
      setWebglFallback(true);
    }
  }, [handleProjectAnchorsUpdate]);

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      worldRef.current?.setScrollProgress(progress);

      const probeY = window.scrollY + window.innerHeight * 0.45;
      for (let i = SECTION_META.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_META[i].id);
        if (el && el.offsetTop <= probeY) {
          setActiveSection(SECTION_META[i].id);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    worldRef.current?.setCinemaMode(cinemaMode);
  }, [cinemaMode]);

  useEffect(() => {
    worldRef.current?.setActiveSkillHighlight(activeSkillIdx);
  }, [activeSkillIdx]);

  useEffect(() => {
    worldRef.current?.setHoveredProject(hoveredProjectIdx);
  }, [hoveredProjectIdx]);

  useEffect(() => {
    worldRef.current?.setFocusedProject(focusedProjectIdx);
  }, [focusedProjectIdx]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key.toLowerCase() === 'h') {
        setCinemaMode((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSelectedProjectIdx(null);
        setSelectedCertificateIdx(null);
        setEditorOpen(false);
        setCinemaMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigateToSection = useCallback((sectionId: KingdomSectionId) => {
    setCinemaMode(false);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSaveProfile = (next: PortfolioProfile) => {
    setProfile(next);
    savePortfolioData(next);
  };

  const handleResetProfile = () => {
    const reset = resetPortfolioData();
    setProfile(reset);
  };

  const handleSaveProject = (updated: ProjectPortalItem) => {
    const nextProjects = profile.projects.map((p) => (p.id === updated.id ? updated : p));
    const nextProfile = { ...profile, projects: nextProjects };
    handleSaveProfile(nextProfile);
  };

  const handleDeleteProject = (id: string) => {
    const nextProjects = profile.projects.filter((p) => p.id !== id);
    handleSaveProfile({ ...profile, projects: nextProjects });
    setSelectedProjectIdx(null);
    setFocusedProjectIdx((prev) => Math.max(0, Math.min(prev, nextProjects.length - 1)));
  };

  const handleSaveCertificate = (updated: CertificateItem) => {
    const nextCerts = profile.certificates.map((c) => (c.id === updated.id ? updated : c));
    const nextProfile = { ...profile, certificates: nextCerts };
    handleSaveProfile(nextProfile);
  };

  const handleDeleteCertificate = (id: string) => {
    const nextCerts = profile.certificates.filter((c) => c.id !== id);
    handleSaveProfile({ ...profile, certificates: nextCerts });
    setSelectedCertificateIdx(null);
  };

  const handleCopyEmail = async () => {
    worldRef.current?.triggerRobotReaction('wave');
    let copied = false;

    try {
      await navigator.clipboard.writeText(profile.email);
      copied = true;
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = profile.email;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      } finally {
        textarea.remove();
      }
    }

    setCopiedEmail(copied);
    setCopyFailed(!copied);
    if (copied) window.setTimeout(() => setCopiedEmail(false), 2200);
  };

  const safeFocusedProjectIdx =
    profile.projects.length > 0
      ? Math.min(focusedProjectIdx, profile.projects.length - 1)
      : 0;
  const activeSkillGroup = profile.skillGroups[activeSkillIdx] ?? profile.skillGroups[0];
  const focusedProject = profile.projects[safeFocusedProjectIdx] ?? null;
  const selectedProject =
    selectedProjectIdx !== null ? profile.projects[selectedProjectIdx] ?? null : null;
  const selectedCertificate =
    selectedCertificateIdx !== null
      ? profile.certificates[selectedCertificateIdx] ?? null
      : null;

  const initials = profile.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
  const hasProfilePhoto =
    Boolean(profile.profilePhotoUrl && profile.profilePhotoUrl.trim()) && !profilePhotoFailed;

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative min-h-screen bg-[#080d14] text-[#f1f8fc] selection:bg-[#29c9e8]/30">
      <ScrollProgressFilament />
      {/* Full-Viewport 3D Three.js World */}
      <div
        ref={canvasMountRef}
        className="portfolio-world-canvas fixed inset-0 z-0 h-full w-full"
        aria-hidden="true"
      />
      <div className="portfolio-mobile-backdrop" aria-hidden="true" />

      {/* Minimal obsidian & icy-slate studio fallback if WebGL is unavailable */}
      {webglFallback && (
        <div
          className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_72%_42%,#0e2b3d_0%,#0a131f_52%,#080d14_100%)]"
          aria-hidden="true"
        />
      )}

      {/* 3D-Projected Geometric Node Markers for Skills */}
      {!cinemaMode && !webglFallback && activeSection === 'skills' && (
        <div className="pointer-events-none fixed inset-0 z-[15] hidden md:block">
          {profile.skillGroups.map((group, idx) => {
            const isSelected = activeSkillIdx === idx;
            return (
              <button
                key={group.id}
                ref={(el) => {
                  skillAnchorRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => setActiveSkillIdx(idx)}
                className={`pointer-events-auto absolute top-0 left-0 flex flex-col items-center text-center transition-opacity duration-200 focus-visible:outline-none ${
                  isSelected ? 'z-20' : 'z-10'
                }`}
                style={{ opacity: 0 }}
              >
                <span
                  className={`font-mono-tech text-[11px] tracking-[0.16em] uppercase px-3 py-1 transition-colors ${
                    isSelected
                      ? 'text-[#f1f8fc] border-b border-[#29c9e8]'
                      : 'text-[#c8d6e2]/72 hover:text-[#f1f8fc]'
                  }`}
                >
                  0{idx + 1} · {group.title}
                </span>
                <span
                  className={`mt-1.5 h-5 w-px bg-gradient-to-b ${
                    isSelected
                      ? 'from-[#80dfff] to-transparent'
                      : 'from-[#c8d6e2]/30 to-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* 3D-Projected Monolith Markers for Projects (up to 4 spatial monoliths) */}
      {!cinemaMode && !webglFallback && activeSection === 'work' && showcaseTab === 'projects' && (
        <div className="pointer-events-none fixed inset-0 z-[15] hidden md:block">
          {profile.projects.slice(0, 4).map((proj, idx) => {
            const isActive = safeFocusedProjectIdx === idx || hoveredProjectIdx === idx;
            return (
              <button
                key={proj.id}
                ref={(el) => {
                  projectAnchorRefs.current[idx] = el;
                }}
                type="button"
                onMouseEnter={() => {
                  setHoveredProjectIdx(idx);
                  setFocusedProjectIdx(idx);
                }}
                onMouseLeave={() => setHoveredProjectIdx(null)}
                onClick={() => {
                  setFocusedProjectIdx(idx);
                  setSelectedProjectIdx(idx);
                }}
                className="pointer-events-auto absolute top-0 left-0 flex flex-col items-center text-center transition-opacity duration-200 focus-visible:outline-none"
                style={{ opacity: 0 }}
              >
                <span
                  className={`font-mono-tech text-[11px] tracking-[0.18em] uppercase px-3 py-1 transition-colors ${
                    isActive
                      ? 'text-[#f1f8fc] border-b border-[#29c9e8]'
                      : 'text-[#c8d6e2]/75 hover:text-[#f1f8fc]'
                  }`}
                >
                  0{idx + 1}
                </span>
                <span className="mt-1 text-[11px] text-[#c8d6e2]/90 max-w-[145px] truncate">
                  {proj.title}
                </span>
                <span
                  className={`mt-1.5 h-5 w-px bg-gradient-to-b ${
                    isActive
                      ? 'from-[#80dfff] to-transparent'
                      : 'from-[#c8d6e2]/30 to-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Top 3-Zone Navigation */}
      <TopNav
        brandName={profile.name}
        activeSection={activeSection}
        cinemaMode={cinemaMode}
        onNavigate={navigateToSection}
        onToggleCinema={() => setCinemaMode((prev) => !prev)}
      />

      {/* Right-Edge Minimal Studio Waypoint Index */}
      {!cinemaMode && (
        <aside
          className="fixed right-6 top-1/2 z-30 -translate-y-1/2 hidden lg:flex flex-col items-end gap-4"
          aria-label="Section index"
        >
          {SECTION_META.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => navigateToSection(sec.id)}
                className="group flex items-center gap-3 py-1 text-right focus-visible:outline-none"
                aria-label={`Jump to ${sec.label}`}
              >
                <span
                  className={`font-mono-tech text-[10px] tracking-[0.18em] uppercase transition-all duration-200 ${
                    isActive
                      ? 'text-[#f1f8fc] opacity-100 translate-x-0'
                      : 'text-[#c8d6e2]/70 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0'
                  }`}
                >
                  {sec.code} · {sec.label}
                </span>
                <span
                  className={`flex items-center justify-center transition-all duration-200 ${
                    isActive ? 'text-[#80dfff] scale-110' : 'text-[#7f97ab]/65 group-hover:text-[#c8d6e2]'
                  }`}
                >
                  <FourPointStar className={isActive ? 'w-3 h-3' : 'w-2 h-2'} />
                </span>
              </button>
            );
          })}
        </aside>
      )}

      {/* Collapsible Bottom Dock when inspecting 3D View */}
      {cinemaMode && (
        <div className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 max-w-[min(860px,94vw)] w-max">
          <div className="obsidian-panel flex flex-wrap items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs">
            <span className="font-mono-tech text-[11px] text-[#80dfff] tracking-[0.12em] uppercase mr-2 hidden sm:inline">
              Drag to orbit · Scroll to zoom
            </span>
            {SECTION_META.map((sec, idx) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  const maxScroll = Math.max(
                    1,
                    document.documentElement.scrollHeight - window.innerHeight,
                  );
                  const targetProgress = idx / (SECTION_META.length - 1);
                  window.scrollTo({ top: targetProgress * maxScroll, behavior: 'smooth' });
                  worldRef.current?.setScrollProgress(targetProgress);
                  setCinemaMode(false);
                }}
                className="rounded-full border border-[#c8d6e2]/20 px-3 py-1.5 font-mono-tech text-[11px] tracking-[0.1em] uppercase text-[#c8d6e2] hover:border-[#29c9e8] hover:text-[#f1f8fc] transition-colors whitespace-nowrap min-h-[36px]"
              >
                {sec.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCinemaMode(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#116b85] px-4 py-1.5 font-mono-tech text-[11px] tracking-[0.1em] uppercase text-[#f1f8fc] hover:bg-[#1788a8] transition-colors whitespace-nowrap min-h-[36px]"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Return</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Continuous Portfolio Flow */}
      <main
        className={`relative z-10 transition-opacity duration-300 ${
          cinemaMode ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        {/* ================================================================
            SECTION 00: HERO
           ================================================================ */}
        <section
          id="hero"
          className="portfolio-section relative flex min-h-screen items-center px-6 pt-24 pb-20 sm:px-12 lg:px-20"
        >
          <div className="mx-auto w-full max-w-7xl">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.11, delayChildren: 0.12 } },
              }}
              className="max-w-2xl"
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: STUDIO_EASE } },
                }}
                className="mb-5"
              >
                <HeroOrbitalFlourish />
              </motion.div>

              <div className="overflow-hidden py-1">
                <motion.h1
                  variants={{
                    hidden: { opacity: 0, y: 48 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.85, ease: STUDIO_EASE },
                    },
                  }}
                  className="font-display text-celestial-silver font-bold uppercase tracking-[-0.03em] leading-[0.94] text-balance"
                  style={{ fontSize: 'clamp(2.5rem, 6.8vw, 6.25rem)' }}
                >
                  {profile.name}
                </motion.h1>
              </div>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: STUDIO_EASE } },
                }}
                className="mt-6 flex items-center gap-4"
              >
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.75, delay: 0.42, ease: STUDIO_EASE }}
                  className="h-px w-10 origin-left bg-[#29c9e8]"
                />
                <p className="font-mono-tech text-xs sm:text-sm tracking-[0.26em] uppercase text-[#c8d6e2]">
                  {profile.role}
                </p>
              </motion.div>

              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: STUDIO_EASE } },
                }}
                className="mt-6 font-body text-base sm:text-lg text-[#c8d6e2]/80 leading-relaxed max-w-md"
              >
                {profile.tagline}
              </motion.p>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: STUDIO_EASE } },
                }}
                className="mt-9 flex flex-wrap items-center gap-4"
              >
                <MagneticAction>
                  <button
                    type="button"
                    onClick={() => {
                      worldRef.current?.triggerRobotReaction('nod');
                      navigateToSection('about');
                    }}
                    className="group inline-flex items-center gap-3.5 rounded-full border border-[#c8d6e2]/32 bg-[#0b131e]/85 px-8 py-3.5 font-mono-tech text-xs tracking-[0.18em] uppercase text-[#f1f8fc] transition-all duration-200 hover:border-[#80dfff] hover:bg-[#0e4e66]/55 hover:shadow-[0_0_28px_rgba(41,201,232,0.38)] min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#80dfff]"
                  >
                    <span>Explore Portfolio</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </MagneticAction>
              </motion.div>
            </motion.div>
          </div>

          <motion.button
            type="button"
            onClick={() => navigateToSection('about')}
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-[#c8d6e2]/75 hover:text-[#f1f8fc] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#80dfff]"
            aria-label="Scroll to About"
          >
            <span className="flex h-10 w-6 items-center justify-center rounded-full border border-[#c8d6e2]/25 bg-[#080d14]/80">
              <ChevronDown className="w-3.5 h-3.5" />
            </span>
          </motion.button>
        </section>

        {/* ================================================================
            SECTION 01: ABOUT
           ================================================================ */}
        <section
          id="about"
          className="portfolio-section relative flex min-h-screen items-center px-6 py-24 sm:px-12 lg:px-20"
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-3/5 folio-scrim-left" />

          <div className="relative mx-auto w-full max-w-7xl">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.1 } },
              }}
              className="max-w-xl"
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: STUDIO_EASE } },
                }}
                className="flex items-center justify-between gap-4"
              >
                <p className="font-mono-tech text-xs tracking-[0.22em] uppercase text-[#80dfff]">
                  01 / About
                </p>
                <button
                  type="button"
                  onClick={() => openEditorOn('profile')}
                  className="inline-flex items-center gap-1.5 text-xs text-[#c8d6e2]/80 hover:text-[#f1f8fc] underline decoration-[#c8d6e2]/30 underline-offset-4 transition-colors min-h-[36px]"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Edit Bio</span>
                </button>
              </motion.div>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: STUDIO_EASE } },
                }}
                className="mt-4 flex items-center gap-5"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#c8d6e2]/24 bg-[#0b131e] shadow-[0_14px_34px_rgba(0,0,0,0.65)]">
                  {hasProfilePhoto ? (
                    <img
                      src={profile.profilePhotoUrl}
                      alt={profile.name}
                      referrerPolicy="no-referrer"
                      onError={() => setProfilePhotoFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_30%_25%,#13394f_0%,#0b131e_78%)]"
                      aria-hidden="true"
                    >
                      <span className="font-display text-lg font-bold tracking-wider text-celestial-silver">
                        {initials || 'HE'}
                      </span>
                    </div>
                  )}
                </div>

                <h2
                  className="font-display text-celestial-silver font-bold tracking-tight leading-[1.06] text-balance"
                  style={{ fontSize: 'clamp(1.85rem, 3.6vw, 3.1rem)' }}
                >
                  {profile.bioHeading}
                </h2>
              </motion.div>

              <motion.div
                variants={{
                  hidden: { scaleX: 0, opacity: 0 },
                  visible: {
                    scaleX: 1,
                    opacity: 1,
                    transition: { duration: 0.7, ease: STUDIO_EASE },
                  },
                }}
                className="my-6 origin-left celestial-rule-left"
              />

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: STUDIO_EASE } },
                }}
                className="space-y-5 text-base sm:text-[17px] leading-[1.78] text-[#f1f8fc]/90"
              >
                {profile.bioParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </motion.div>

              <motion.div
                variants={{
                  hidden: { scaleX: 0, opacity: 0 },
                  visible: {
                    scaleX: 1,
                    opacity: 1,
                    transition: { duration: 0.7, ease: STUDIO_EASE },
                  },
                }}
                className="my-7 origin-left celestial-rule-left"
              />

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: STUDIO_EASE } },
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm"
              >
                <div>
                  <p className="font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[#7f97ab]">
                    Identity
                  </p>
                  <p className="mt-1.5 text-[#f1f8fc]">{profile.role}</p>
                </div>
                <div>
                  <p className="font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[#7f97ab]">
                    University
                  </p>
                  <p className="mt-1.5 text-[#f1f8fc]">{profile.university}</p>
                </div>
                <div>
                  <p className="font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[#7f97ab]">
                    Department
                  </p>
                  <p className="mt-1.5 text-[#c8d6e2]">{profile.department}</p>
                </div>
                <div>
                  <p className="font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[#7f97ab]">
                    Focus Areas
                  </p>
                  <p className="mt-1.5 text-[#c8d6e2] leading-relaxed">{profile.academicFocus}</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ================================================================
            SECTION 02: SKILLS
           ================================================================ */}
        <section
          id="skills"
          className="portfolio-section relative flex min-h-screen flex-col justify-end px-6 pt-28 pb-16 sm:px-12 lg:px-20"
        >
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 folio-scrim-bottom" />

          <div className="relative mx-auto w-full max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: STUDIO_EASE }}
            >
              <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
                <div>
                  <p className="font-mono-tech text-xs tracking-[0.22em] uppercase text-[#80dfff]">
                    02 / Skills &amp; Foundations
                  </p>
                  <h2
                    className="mt-2 font-display text-celestial-silver font-bold tracking-tight text-balance"
                    style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.95rem)' }}
                  >
                    Technical Disciplines
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {profile.skillGroups.map((group, idx) => {
                    const isSelected = activeSkillIdx === idx;
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => setActiveSkillIdx(idx)}
                        className={`relative inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono-tech text-xs tracking-[0.1em] uppercase transition-colors min-h-[40px] whitespace-nowrap ${
                          isSelected
                            ? 'border-[#29c9e8] text-[#f1f8fc]'
                            : 'border-[#c8d6e2]/20 bg-[#0a121c]/85 text-[#c8d6e2]/80 hover:border-[#80dfff]/50 hover:text-[#f1f8fc]'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="activeSkillTabBg"
                            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                            className="absolute inset-0 -z-10 rounded-full bg-[#0e4e66]/65 shadow-[0_0_24px_rgba(41,201,232,0.34)]"
                          />
                        )}
                        <span>0{idx + 1}</span>
                        <span className="hidden sm:inline">· {group.title}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => openEditorOn('skills')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#c8d6e2]/20 bg-[#0a121c]/85 px-3.5 py-2 text-xs text-[#c8d6e2]/80 hover:border-[#29c9e8] hover:text-[#f1f8fc] transition-colors min-h-[40px]"
                    aria-label="Edit skills"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>
                </div>
              </div>

              <div className="celestial-rule" />

              <AnimatePresence mode="wait">
                {activeSkillGroup && (
                  <motion.div
                    key={activeSkillGroup.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: STUDIO_EASE }}
                    className="pt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                  >
                    <div className="lg:col-span-5 flex items-start gap-4">
                      <motion.div
                        initial={{ rotate: -18, scale: 0.9 }}
                        animate={{ rotate: 0, scale: 1 }}
                        transition={{ duration: 0.45, ease: STUDIO_EASE }}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#c8d6e2]/26 bg-[#0b131e]"
                      >
                        {renderArtifactGlyph(activeSkillGroup.artifactShape)}
                      </motion.div>
                      <div>
                        <span className="font-mono-tech text-xs tracking-[0.18em] uppercase text-[#80dfff]">
                          Domain 0{activeSkillIdx + 1}
                        </span>
                        <h3 className="mt-1 font-display text-2xl tracking-tight text-[#f1f8fc]">
                          {activeSkillGroup.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-[#c8d6e2]/80">
                          {activeSkillGroup.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="lg:col-span-7">
                      {activeSkillGroup.items.length > 0 ? (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-base text-[#f1f8fc]">
                          {activeSkillGroup.items.map((skill, sIdx) => (
                            <motion.li
                              key={`${skill}-${sIdx}`}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: 0.32,
                                delay: sIdx * 0.05,
                                ease: STUDIO_EASE,
                              }}
                              onMouseEnter={() => worldRef.current?.triggerRobotReaction('acknowledge')}
                              className="group flex items-center gap-3 border-b border-[#c8d6e2]/12 pb-2 transition-transform duration-200 hover:translate-x-1.5 hover:border-[#29c9e8]/55"
                            >
                              <FourPointStar className="w-2.5 h-2.5 text-[#29c9e8] shrink-0 transition-transform duration-300 group-hover:rotate-45 group-hover:scale-125" />
                              <span className="transition-colors group-hover:text-white">{skill}</span>
                            </motion.li>
                          ))}
                        </ul>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-[#c8d6e2]/20 bg-[#0a121c]/75 px-5 py-4">
                          <p className="text-sm text-[#c8d6e2]/80">
                            No skills added under <strong className="text-[#f1f8fc]">{activeSkillGroup.title}</strong> yet.
                          </p>
                          <button
                            type="button"
                            onClick={() => openEditorOn('skills')}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#29c9e8]/60 bg-[#0e4e66]/50 px-4 py-2 text-xs text-[#f1f8fc] hover:bg-[#136c8a] transition-colors min-h-[36px]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Skills</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </section>

        {/* ================================================================
            SECTION 03: PROJECTS
           ================================================================ */}
        <section
          id="work"
          className="portfolio-section relative flex min-h-screen flex-col justify-end px-6 pt-28 pb-16 sm:px-12 lg:px-20"
        >
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 folio-scrim-bottom" />

          <div className="relative mx-auto w-full max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: STUDIO_EASE }}
            >
              <div className="flex flex-wrap items-end justify-between gap-4 pb-5">
                <div>
                  <p className="font-mono-tech text-xs tracking-[0.22em] uppercase text-[#80dfff]">
                    {showcaseTab === 'projects'
                      ? '03 / Selected Work'
                      : '03 / Certificates & Courses'}
                  </p>
                  <h2
                    className="mt-2 font-display text-celestial-silver font-bold tracking-tight text-balance"
                    style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.95rem)' }}
                  >
                    {showcaseTab === 'projects'
                      ? 'Project Showcase'
                      : 'Certificates & Coursework'}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Segmented Switcher: Projects vs Certificates & Courses */}
                  <div
                    className="inline-flex items-center rounded-full border border-[#c8d6e2]/20 bg-[#0a121c]/90 p-1"
                    role="tablist"
                    aria-label="Showcase category"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={showcaseTab === 'projects'}
                      onClick={() => setShowcaseTab('projects')}
                      className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] tracking-[0.1em] uppercase transition-colors whitespace-nowrap min-h-[34px] ${
                        showcaseTab === 'projects'
                          ? 'bg-[#116b85] text-[#f1f8fc]'
                          : 'text-[#c8d6e2]/80 hover:text-[#f1f8fc]'
                      }`}
                    >
                      Projects
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={showcaseTab === 'certificates'}
                      onClick={() => {
                        setHoveredProjectIdx(null);
                        setShowcaseTab('certificates');
                      }}
                      className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] tracking-[0.1em] uppercase transition-colors whitespace-nowrap min-h-[34px] ${
                        showcaseTab === 'certificates'
                          ? 'bg-[#116b85] text-[#f1f8fc]'
                          : 'text-[#c8d6e2]/80 hover:text-[#f1f8fc]'
                      }`}
                    >
                      Certificates
                    </button>
                  </div>

                  {showcaseTab === 'projects' ? (
                    <>
                      {profile.projects.slice(0, 4).map((proj, idx) => {
                        const isFocused = safeFocusedProjectIdx === idx;
                        return (
                          <button
                            key={proj.id}
                            type="button"
                            onMouseEnter={() => {
                              setHoveredProjectIdx(idx);
                              setFocusedProjectIdx(idx);
                            }}
                            onMouseLeave={() => setHoveredProjectIdx(null)}
                            onClick={() => setFocusedProjectIdx(idx)}
                            className={`rounded-full border px-4 py-2 font-mono-tech text-xs tracking-[0.12em] uppercase transition-all min-h-[40px] whitespace-nowrap ${
                              isFocused
                                ? 'border-[#29c9e8] bg-[#0e4e66]/60 text-[#f1f8fc] shadow-[0_0_24px_rgba(41,201,232,0.34)]'
                                : 'border-[#c8d6e2]/20 bg-[#0a121c]/85 text-[#c8d6e2]/80 hover:border-[#80dfff]/50 hover:text-[#f1f8fc]'
                            }`}
                          >
                            0{idx + 1}
                          </button>
                        );
                      })}

                      {focusedProject && (
                        <MagneticAction>
                          <button
                            type="button"
                            onClick={() => {
                              worldRef.current?.triggerRobotReaction('acknowledge');
                              setSelectedProjectIdx(safeFocusedProjectIdx);
                            }}
                            className="group inline-flex items-center gap-2 rounded-full border border-[#80dfff]/45 bg-[#0e4e66]/65 px-5 py-2 font-mono-tech text-xs tracking-[0.14em] uppercase text-[#f1f8fc] shadow-[0_0_24px_rgba(41,201,232,0.34)] hover:bg-[#136c8a] hover:border-[#80dfff] transition-all min-h-[40px] whitespace-nowrap"
                          >
                            <span>Inspect Project</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                          </button>
                        </MagneticAction>
                      )}

                      <button
                        type="button"
                        onClick={() => openEditorOn('projects')}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#c8d6e2]/20 bg-[#0a121c]/85 px-4 py-2 text-xs text-[#c8d6e2]/80 hover:border-[#29c9e8] hover:text-[#f1f8fc] transition-colors min-h-[40px]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Manage Projects</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openEditorOn('certificates')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#c8d6e2]/20 bg-[#0a121c]/85 px-4 py-2 text-xs text-[#c8d6e2]/80 hover:border-[#29c9e8] hover:text-[#f1f8fc] transition-colors min-h-[40px]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Manage Certificates</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="celestial-rule mb-6" />

              <AnimatePresence mode="wait">
                {showcaseTab === 'projects' ? (
                  profile.projects.length > 0 ? (
                    <motion.div
                      key="projects-grid"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3, ease: STUDIO_EASE }}
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
                    >
                      {profile.projects.map((proj, idx) => (
                        <ProjectCard3D
                          key={proj.id}
                          project={proj}
                          index={idx}
                          isFocused={safeFocusedProjectIdx === idx}
                          onFocus={() => {
                            if (idx < 4) setHoveredProjectIdx(idx);
                            setFocusedProjectIdx(idx);
                          }}
                          onBlur={() => setHoveredProjectIdx(null)}
                          onInspect={() => {
                            worldRef.current?.triggerRobotReaction('acknowledge');
                            setFocusedProjectIdx(idx);
                            setSelectedProjectIdx(idx);
                          }}
                        />
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="projects-empty"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="rounded-xl border border-dashed border-[#c8d6e2]/22 bg-[#0a121c]/80 p-8 text-center"
                    >
                      <p className="text-sm text-[#c8d6e2]/80">
                        No projects added yet. Add your first Computer Science project anytime.
                      </p>
                      <button
                        type="button"
                        onClick={() => openEditorOn('projects')}
                        className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#116b85] px-5 py-2.5 text-xs font-medium text-[#f1f8fc] hover:bg-[#1788a8] transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add First Project</span>
                      </button>
                    </motion.div>
                  )
                ) : profile.certificates.length > 0 ? (
                  <motion.div
                    key="certificates-grid"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: STUDIO_EASE }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
                  >
                    {profile.certificates.map((cert, idx) => (
                      <CertificateCard3D
                        key={cert.id}
                        certificate={cert}
                        index={idx}
                        onInspect={() => {
                          worldRef.current?.triggerRobotReaction('nod');
                          setSelectedCertificateIdx(idx);
                        }}
                      />
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key="certificates-empty"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="rounded-xl border border-dashed border-[#c8d6e2]/22 bg-[#0a121c]/80 p-8 text-center"
                  >
                    <p className="text-sm text-[#c8d6e2]/80">
                      No certificates listed yet. Upload your Cisco certificate or any completed coursework.
                    </p>
                    <button
                      type="button"
                      onClick={() => openEditorOn('certificates')}
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#116b85] px-5 py-2.5 text-xs font-medium text-[#f1f8fc] hover:bg-[#1788a8] transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Certificate</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </section>

        {/* ================================================================
            SECTION 04: CONTACT
           ================================================================ */}
        <section
          id="contact"
          className="portfolio-section relative flex min-h-screen flex-col justify-end px-6 pt-32 pb-10 sm:px-12 lg:px-20"
        >
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 folio-scrim-bottom" />

          <div className="relative mx-auto w-full max-w-5xl text-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.1 } },
              }}
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, scale: 0.85 },
                  visible: {
                    opacity: 1,
                    scale: 1,
                    transition: { duration: 0.7, ease: STUDIO_EASE },
                  },
                }}
                className="mx-auto mb-5 flex justify-center"
                aria-hidden="true"
              >
                <motion.svg
                  viewBox="0 0 64 64"
                  fill="none"
                  className="w-11 h-11 text-[#80dfff]"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
                >
                  <circle cx="32" cy="32" r="24" stroke="currentColor" strokeOpacity="0.3" strokeDasharray="3 5" />
                  <circle cx="32" cy="32" r="14" stroke="#C8D6E2" strokeOpacity="0.4" />
                  <path d="M32 6V14M32 50V58M6 32H14M50 32H58" stroke="currentColor" strokeOpacity="0.55" />
                </motion.svg>
              </motion.div>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: STUDIO_EASE } },
                }}
                className="mx-auto flex items-center justify-center gap-3 font-mono-tech text-xs tracking-[0.22em] uppercase text-[#80dfff]"
              >
                <FourPointStar className="w-2.5 h-2.5" />
                <span>04 / Contact</span>
                <FourPointStar className="w-2.5 h-2.5" />
              </motion.div>

              <motion.h2
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: STUDIO_EASE } },
                }}
                className="mt-3 font-display text-celestial-silver font-bold tracking-tight text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4.8vw, 4rem)' }}
              >
                Let&apos;s Build Something Thoughtful
              </motion.h2>

              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: STUDIO_EASE } },
                }}
                className="mx-auto mt-3 max-w-lg text-sm sm:text-base leading-relaxed text-[#c8d6e2]/80"
              >
                Open to software engineering internships, collaborative builds, and academic
                conversations.
              </motion.p>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: STUDIO_EASE } },
                }}
                className="mt-7 flex flex-wrap items-center justify-center gap-4"
              >
                <MagneticAction>
                  <a
                    href={`mailto:${profile.email}`}
                    onMouseEnter={() => worldRef.current?.triggerRobotReaction('nod')}
                    className="inline-flex items-center gap-2.5 rounded-full border border-[#80dfff]/45 bg-[#0e4e66]/60 px-8 py-3.5 font-mono-tech text-xs tracking-[0.16em] uppercase text-[#f1f8fc] shadow-[0_0_28px_rgba(41,201,232,0.34)] hover:bg-[#136c8a] transition-all min-h-[48px]"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Send Email</span>
                  </a>
                </MagneticAction>

                <MagneticAction>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-live="polite"
                    title={copyFailed ? 'Copy was not available. Select the email address to copy it.' : undefined}
                    className="inline-flex items-center gap-2.5 rounded-full border border-[#c8d6e2]/24 bg-[#0a121c]/90 px-6 py-3.5 font-mono-tech text-xs tracking-[0.08em] text-[#f1f8fc] hover:border-[#29c9e8] hover:text-white transition-colors min-h-[48px]"
                  >
                    {copiedEmail || copyFailed ? (
                      <>
                        {copiedEmail && <Check className="w-4 h-4 text-[#80dfff]" />}
                        <span>{copiedEmail ? 'Email Copied' : 'Copy Unavailable'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>{profile.email}</span>
                      </>
                    )}
                  </button>
                </MagneticAction>
              </motion.div>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: STUDIO_EASE } },
                }}
                className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs sm:text-sm"
              >
                {profile.contactLinks.map((link) => {
                  const hasHref = Boolean(link.href && link.href.trim());
                  if (!hasHref) {
                    return (
                      <button
                        key={link.id}
                        type="button"
                        onClick={() => openEditorOn('contact')}
                        className="group relative inline-flex min-w-0 max-w-full items-center gap-2 text-[#c8d6e2]/80 hover:text-[#f1f8fc] transition-colors py-1"
                      >
                        <span className="font-mono-tech text-[11px] tracking-[0.12em] uppercase text-[#80dfff] group-hover:text-[#f1f8fc]">
                          {link.label}
                        </span>
                        <span aria-hidden="true" className="text-[#29c9e8]">
                          /
                        </span>
                        <span className="underline decoration-dashed decoration-[#c8d6e2]/28 underline-offset-4 group-hover:decoration-[#29c9e8]">
                          {link.value}
                        </span>
                      </button>
                    );
                  }
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      target={link.href.startsWith('http') ? '_blank' : undefined}
                      rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                      className="group relative inline-flex items-center gap-2 text-[#c8d6e2]/80 hover:text-[#f1f8fc] transition-colors py-1"
                    >
                      <span className="font-mono-tech text-[11px] tracking-[0.12em] uppercase text-[#80dfff] group-hover:text-[#f1f8fc]">
                        {link.label}
                      </span>
                      <span aria-hidden="true" className="text-[#29c9e8]">
                        /
                      </span>
                      <span className="break-all sm:break-normal underline decoration-[#c8d6e2]/28 underline-offset-4 group-hover:decoration-[#29c9e8]">
                        {link.value}
                      </span>
                    </a>
                  );
                })}
              </motion.div>
            </motion.div>

            {/* Quiet Studio Footer */}
            <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#c8d6e2]/14 pt-5 text-xs text-[#7f97ab]">
              <span>
                © {new Date().getFullYear()} {profile.name} · {profile.role}
              </span>
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => openEditorOn('profile')}
                  className="hover:text-[#f1f8fc] transition-colors"
                >
                  Customize Content
                </button>
                <button
                  type="button"
                  onClick={() => navigateToSection('hero')}
                  className="hover:text-[#f1f8fc] transition-colors"
                >
                  Back to Top
                </button>
              </div>
            </footer>
          </div>
        </section>
      </main>

      {/* Modals */}
      <ProjectPortalModal
        project={selectedProject}
        onClose={() => setSelectedProjectIdx(null)}
        onSaveProject={handleSaveProject}
        onDeleteProject={handleDeleteProject}
      />

      <CertificateModal
        certificate={selectedCertificate}
        onClose={() => setSelectedCertificateIdx(null)}
        onSaveCertificate={handleSaveCertificate}
        onDeleteCertificate={handleDeleteCertificate}
      />

      <PortfolioEditorModal
        open={editorOpen}
        initialTab={editorTab}
        profile={profile ?? DEFAULT_PORTFOLIO_DATA}
        onClose={() => setEditorOpen(false)}
        onSave={handleSaveProfile}
        onReset={handleResetProfile}
      />
    </div>
    </MotionConfig>
  );
}

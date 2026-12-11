import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { ArrowUpRight, Award } from 'lucide-react';
import { CertificateItem, ProjectPortalItem } from '../data/portfolioData';

export const STUDIO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const ScrollProgressFilament: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#137491] via-[#29c9e8] to-[#f1f8fc] pointer-events-none"
      style={{ scaleX }}
    />
  );
};

interface MagneticActionProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export const MagneticAction: React.FC<MagneticActionProps> = ({
  children,
  className = '',
  strength = 0.22,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.5 });

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReduced || e.pointerType !== 'mouse') return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      x.set(dx);
      y.set(dy);
    },
    [prefersReduced, strength, x, y],
  );

  const handlePointerLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface ProjectCard3DProps {
  project: ProjectPortalItem;
  index: number;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onInspect: () => void;
}

function renderProjectDiagram(index: number) {
  switch (index % 4) {
    case 0:
      return (
        <svg viewBox="0 0 180 96" fill="none" className="w-full h-full" aria-hidden="true">
          <rect x="20" y="14" width="140" height="68" stroke="#C8D6E2" strokeOpacity="0.18" />
          <polygon points="90,20 124,48 90,76 56,48" stroke="#29C9E8" strokeWidth="1.2" />
          <circle cx="90" cy="48" r="18" stroke="#C8D6E2" strokeOpacity="0.48" strokeDasharray="3 3" />
          <circle cx="90" cy="48" r="3" fill="#F1F8FC" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 180 96" fill="none" className="w-full h-full" aria-hidden="true">
          <circle cx="90" cy="48" r="30" stroke="#C8D6E2" strokeOpacity="0.22" />
          <ellipse cx="90" cy="48" rx="44" ry="15" stroke="#29C9E8" strokeWidth="1.2" transform="rotate(-14 90 48)" />
          <ellipse cx="90" cy="48" rx="44" ry="15" stroke="#C8D6E2" strokeOpacity="0.45" transform="rotate(24 90 48)" />
          <circle cx="90" cy="48" r="3.5" fill="#80DFFF" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 180 96" fill="none" className="w-full h-full" aria-hidden="true">
          <path d="M36 70L90 18L144 70H36Z" stroke="#C8D6E2" strokeOpacity="0.42" />
          <path d="M58 64L90 30L122 64H58Z" stroke="#29C9E8" strokeWidth="1.2" />
          <line x1="90" y1="18" x2="90" y2="78" stroke="#C8D6E2" strokeOpacity="0.22" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 180 96" fill="none" className="w-full h-full" aria-hidden="true">
          <polygon points="90,14 128,34 128,64 90,84 52,64 52,34" stroke="#C8D6E2" strokeOpacity="0.38" />
          <polygon points="90,26 112,38 112,60 90,72 68,60 68,38" stroke="#29C9E8" strokeWidth="1.2" />
          <circle cx="90" cy="49" r="3" fill="#F1F8FC" />
        </svg>
      );
  }
}

export const ProjectCard3D: React.FC<ProjectCard3DProps> = ({
  project,
  index,
  isFocused,
  onFocus,
  onBlur,
  onInspect,
}) => {
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project.imageUrl]);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(tiltX, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(tiltY, { stiffness: 220, damping: 24 });

  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(128, 223, 255, 0.2), transparent 62%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    tiltX.set((0.5 - py) * 11);
    tiltY.set((px - 0.5) * 12);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handlePointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
    glareX.set(50);
    glareY.set(50);
    onBlur();
  };

  const hasImage = Boolean(project.imageUrl && project.imageUrl.trim()) && !imgFailed;

  return (
    <motion.button
      ref={cardRef}
      type="button"
      onMouseEnter={onFocus}
      onFocus={onFocus}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onInspect}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: STUDIO_EASE }}
      style={{
        transformPerspective: 950,
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      className={`group relative flex flex-col justify-between rounded-xl border p-4 sm:p-5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#80dfff] ${
        isFocused
          ? 'border-[#29c9e8]/80 bg-[#0d1926]/95 shadow-[0_22px_48px_-14px_rgba(41,201,232,0.34)]'
          : 'border-[#c8d6e2]/16 bg-[#0a121c]/90 hover:border-[#80dfff]/55'
      }`}
    >
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glareBg }}
      />

      <div className="relative overflow-hidden rounded-lg border border-[#c8d6e2]/14 bg-[radial-gradient(ellipse_at_center,#102638_0%,#0a121c_72%,#080d14_100%)] h-28 mb-4">
        <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105">
          {hasImage ? (
            <img
              src={project.imageUrl}
              alt={project.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            renderProjectDiagram(index)
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#080d14] to-transparent pointer-events-none" />
        <span className="absolute top-2.5 left-3 font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#80dfff] drop-shadow">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="absolute top-2.5 right-3 inline-flex items-center justify-center w-6 h-6 rounded-full border border-[#c8d6e2]/22 bg-[#080d14]/80 text-[#c8d6e2] opacity-75 transition-all duration-200 group-hover:opacity-100 group-hover:border-[#29c9e8] group-hover:text-[#f1f8fc] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>

      <div className="relative">
        <p className="font-mono-tech text-[10px] tracking-[0.14em] uppercase text-[#7f97ab] truncate">
          {project.category}
        </p>
        <h3 className="mt-1.5 font-display text-base sm:text-lg font-semibold tracking-tight text-[#f1f8fc] group-hover:text-white transition-colors line-clamp-1">
          {project.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#c8d6e2]/80 line-clamp-2">
          {project.summary}
        </p>

        <div className="mt-3 pt-2.5 border-t border-[#c8d6e2]/12 flex flex-wrap items-center gap-1.5 font-mono-tech text-[10px] text-[#9bb1c4]">
          {project.technologies.length > 0 ? (
            project.technologies.slice(0, 3).map((tech, tIdx) => (
              <React.Fragment key={`${tech}-${tIdx}`}>
                {tIdx > 0 && <span aria-hidden="true" className="text-[#29c9e8]">·</span>}
                <span className="truncate max-w-[96px]">{tech}</span>
              </React.Fragment>
            ))
          ) : (
            <span className="text-[#7f97ab]">Click to customize</span>
          )}
        </div>
      </div>
    </motion.button>
  );
};

interface CertificateCard3DProps {
  certificate: CertificateItem;
  index: number;
  onInspect: () => void;
}

export const CertificateCard3D: React.FC<CertificateCard3DProps> = ({
  certificate,
  index,
  onInspect,
}) => {
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [certificate.imageUrl]);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(tiltX, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(tiltY, { stiffness: 220, damping: 24 });
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(128, 223, 255, 0.2), transparent 62%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    tiltX.set((0.5 - py) * 10);
    tiltY.set((px - 0.5) * 11);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handlePointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
    glareX.set(50);
    glareY.set(50);
  };

  const hasImage = Boolean(certificate.imageUrl && certificate.imageUrl.trim()) && !imgFailed;

  return (
    <motion.button
      ref={cardRef}
      type="button"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onInspect}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: STUDIO_EASE }}
      style={{
        transformPerspective: 950,
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      className="group relative flex flex-col justify-between rounded-xl border border-[#c8d6e2]/16 bg-[#0a121c]/90 p-4 sm:p-5 text-left transition-colors duration-200 hover:border-[#29c9e8]/75 hover:bg-[#0d1926]/95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#80dfff]"
    >
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glareBg }}
      />

      <div className="relative overflow-hidden rounded-lg border border-[#c8d6e2]/14 bg-[radial-gradient(ellipse_at_center,#102638_0%,#0a121c_72%,#080d14_100%)] h-28 mb-4">
        <div className="absolute inset-0 flex items-center justify-center transition-transform duration-500 ease-out group-hover:scale-105">
          {hasImage ? (
            <img
              src={certificate.imageUrl}
              alt={certificate.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 text-[#80dfff]/80">
              <Award className="w-7 h-7 stroke-[1.3]" />
              <span className="font-mono-tech text-[9px] tracking-[0.2em] uppercase text-[#7f97ab]">
                Certificate Preview
              </span>
            </div>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#080d14] to-transparent pointer-events-none" />
        <span className="absolute top-2.5 left-3 font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#80dfff]">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="absolute top-2.5 right-3 inline-flex items-center justify-center w-6 h-6 rounded-full border border-[#c8d6e2]/22 bg-[#080d14]/80 text-[#c8d6e2] opacity-75 transition-all duration-200 group-hover:opacity-100 group-hover:border-[#29c9e8] group-hover:text-[#f1f8fc] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>

      <div className="relative">
        <p className="font-mono-tech text-[10px] tracking-[0.14em] uppercase text-[#7f97ab] truncate">
          {certificate.issuer}
        </p>
        <h3 className="mt-1.5 font-display text-base sm:text-lg font-semibold tracking-tight text-[#f1f8fc] group-hover:text-white transition-colors line-clamp-1">
          {certificate.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#c8d6e2]/80 line-clamp-2">
          {certificate.courseDetails}
        </p>

        <div className="mt-3 pt-2.5 border-t border-[#c8d6e2]/12 flex items-center justify-between gap-2 font-mono-tech text-[10px] text-[#9bb1c4]">
          <span className="truncate">{certificate.date}</span>
          {certificate.skillsCovered.length > 0 && (
            <span className="text-[#80dfff] truncate">{certificate.skillsCovered[0]}</span>
          )}
        </div>
      </div>
    </motion.button>
  );
};

import React, { useState } from 'react';
import { Menu, Moon, X } from 'lucide-react';
import { KingdomSectionId } from '../three/KingdomWorld';
import { CelestialMonogram, FourPointStar } from './CelestialOrnaments';

interface TopNavProps {
  brandName?: string;
  activeSection: KingdomSectionId;
  cinemaMode: boolean;
  onNavigate: (section: KingdomSectionId) => void;
  onToggleCinema: () => void;
}

const NAV_LINKS: Array<{ id: KingdomSectionId; label: string }> = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'work', label: 'Work' },
  { id: 'contact', label: 'Contact' },
];

export const TopNav: React.FC<TopNavProps> = ({
  brandName = 'Heba Elalfy',
  activeSection,
  cinemaMode,
  onNavigate,
  onToggleCinema,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (section: KingdomSectionId) => {
    setMobileMenuOpen(false);
    onNavigate(section);
  };

  return (
    <header className="portfolio-top-nav fixed top-0 left-0 right-0 z-40 bg-gradient-to-b from-[#080d14]/92 via-[#080d14]/65 to-transparent">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-8 lg:px-12">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('hero')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#80dfff]"
          aria-label="Return to top"
        >
          <CelestialMonogram className="w-8 h-8" />
          <span className="font-display text-xs sm:text-sm tracking-[0.2em] text-[#f1f8fc] uppercase hidden sm:inline">
            {brandName}
          </span>
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-12"
          aria-label="Primary sections"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`group relative py-1.5 text-xs font-mono-tech tracking-[0.18em] uppercase transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#80dfff] ${
                  isActive ? 'text-[#f1f8fc]' : 'text-[#c8d6e2]/72 hover:text-[#f1f8fc]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-1/2 -bottom-1 h-px -translate-x-1/2 bg-gradient-to-r from-transparent via-[#29c9e8] to-transparent transition-all duration-200 ${
                    isActive ? 'w-14 opacity-100' : 'w-0 opacity-0 group-hover:w-8 group-hover:opacity-65'
                  }`}
                />
                {isActive && (
                  <FourPointStar className="w-2.5 h-2.5 text-[#80dfff] absolute left-1/2 -bottom-2.5 -translate-x-1/2" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleCinema}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-mono-tech tracking-[0.12em] uppercase transition-all duration-200 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#80dfff] ${
              cinemaMode
                ? 'border-[#80dfff]/80 bg-[#0e4e66]/55 text-[#f1f8fc] shadow-[0_0_22px_rgba(41,201,232,0.38)]'
                : 'border-[#c8d6e2]/22 bg-[#0c1521]/85 text-[#c8d6e2] hover:border-[#29c9e8]/70 hover:text-[#f1f8fc]'
            }`}
            aria-pressed={cinemaMode}
            title="Toggle unobstructed 3D orbit exploration (H)"
          >
            <Moon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{cinemaMode ? 'Exit 3D View' : '3D View'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#c8d6e2]/22 bg-[#0c1521]/85 text-[#f1f8fc] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#80dfff]"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="portfolio-top-nav__menu md:hidden border-t border-[#c8d6e2]/14 bg-[#080d14]/96 px-6 py-4">
          <nav className="flex flex-col gap-2" aria-label="Mobile sections">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center justify-between py-2.5 text-left font-mono-tech text-xs tracking-[0.2em] uppercase min-h-[44px] ${
                    isActive ? 'text-[#f1f8fc]' : 'text-[#c8d6e2]/75'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <FourPointStar className="w-2.5 h-2.5 text-[#80dfff]" />}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};

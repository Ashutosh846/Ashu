import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Download, ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { RESUME_DOWNLOAD_URL } from '../services/api.js';
import { AntigravityMagnetic } from './AntigravityMotion.jsx';

export const Navbar = () => {
  const { data } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeTarget, setActiveTarget] = useState('#home');
  const location = useLocation();
  const navigate = useNavigate();

  const settings = data?.settings;
  const profile = data?.profile;

  const navItems = (settings?.navigationItems || [])
    .filter((item) => item.isVisible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (location.pathname !== '/') return undefined;

    const sectionIds = navItems
      .map((i) => i.target)
      .filter((t) => t.startsWith('#'))
      .map((t) => t.slice(1));

    if (sectionIds.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveTarget(`#${entry.target.id}`);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [location.pathname, navItems]);

  const handleNavClick = (item) => {
    setMobileOpen(false);
    const target = item.target;

    if (item.isExternal) {
      window.open(target, '_blank', 'noopener,noreferrer');
      return;
    }

    if (target.startsWith('#')) {
      setActiveTarget(target);
      if (location.pathname !== '/') {
        navigate(`/${target}`);
        return;
      }
      const el = document.getElementById(target.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    navigate(target);
  };

  const handleCtaClick = () => {
    const ctaTarget = settings?.navCtaTarget || '#contact';
    handleNavClick({ target: ctaTarget, isExternal: ctaTarget.startsWith('http') });
  };

  const monogram = profile?.monogram || (profile?.name ? profile.name.slice(0, 2).toUpperCase() : '');
  const hasResume = Boolean(profile?.resume?.url);
  const resumeLabel = settings?.resumeButtonLabel;
  const ctaLabel = settings?.navCtaLabel;

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#FFD23F]/95 backdrop-blur-sm border-b-[2.5px] border-[#14213D]'
          : 'bg-[#FFD23F] border-b-2 border-transparent'
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="pg-container h-[76px] flex items-center justify-between gap-4"
      >
        <Link
          to="/"
          onClick={() => handleNavClick({ target: '#home' })}
          className="inline-flex items-center gap-3 group focus-visible:outline-none"
        >
          {monogram && (
            <span className="w-11 h-11 rounded-[11.2px] bg-[#FFFFFF] border-[2.5px] border-[#14213D] shadow-[2px_2px_0_#14213D] flex items-center justify-center font-display text-xl text-[#14213D] group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
              {monogram}
            </span>
          )}
          {profile?.name && (
            <span className="font-extrabold text-base md:text-lg tracking-tight text-[#14213D] hidden sm:inline">
              {profile.name}
            </span>
          )}
        </Link>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive =
              (location.pathname === '/' && activeTarget === item.target) ||
              (item.target !== '/' && !item.target.startsWith('#') && location.pathname.startsWith(item.target));

            return (
              <button
                key={`${item.label}-${item.target}`}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`relative px-3.5 py-2 text-[16px] font-medium rounded-[8px] transition-colors min-h-[44px] flex items-center cursor-pointer ${
                  isActive
                    ? 'text-[#14213D] font-bold'
                    : 'text-[#14213D]/80 hover:text-[#14213D]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navActivePill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 bg-[#FFFFFF] border-2 border-[#14213D] rounded-[8px] shadow-[2px_2px_0_#14213D] -z-10"
                  />
                )}
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {hasResume && (
            <AntigravityMagnetic strength={6}>
              <a
                href={RESUME_DOWNLOAD_URL}
                download
                className="pg-btn pg-btn-surface"
              >
                <Download className="w-4 h-4" />
                <span>{resumeLabel || 'Resume'}</span>
              </a>
            </AntigravityMagnetic>
          )}
          {ctaLabel && (
            <AntigravityMagnetic strength={6}>
              <button type="button" onClick={handleCtaClick} className="pg-btn pg-btn-primary">
                <span>{ctaLabel}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </AntigravityMagnetic>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden w-11 h-11 rounded-[11.2px] bg-[#FFFFFF] border-[2.5px] border-[#14213D] shadow-[2px_2px_0_#14213D] flex items-center justify-center text-[#14213D]"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Animated Mobile Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden bg-[#FFFFFF] border-t-[2.5px] border-b-[2.5px] border-[#14213D]"
          >
            <div className="pg-container py-5 flex flex-col gap-2">
              {navItems.map((item) => {
                const isActive = location.pathname === '/' && activeTarget === item.target;
                return (
                  <button
                    key={`mobile-${item.label}-${item.target}`}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className={`w-full text-left px-4 py-3 rounded-[8px] font-semibold text-base border-2 transition-colors min-h-[44px] ${
                      isActive
                        ? 'bg-[#FFD23F] border-[#14213D] text-[#14213D] shadow-[2px_2px_0_#14213D]'
                        : 'border-transparent text-[#14213D] hover:bg-[#FFD23F]/40'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              <div className="pt-3 mt-2 border-t-2 border-[#14213D]/15 flex flex-col sm:flex-row gap-3">
                {hasResume && (
                  <a
                    href={RESUME_DOWNLOAD_URL}
                    download
                    className="pg-btn pg-btn-surface w-full"
                  >
                    <Download className="w-4 h-4" />
                    <span>{resumeLabel || 'Resume'}</span>
                  </a>
                )}
                {ctaLabel && (
                  <button
                    type="button"
                    onClick={handleCtaClick}
                    className="pg-btn pg-btn-primary w-full"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

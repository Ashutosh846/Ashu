import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Download, MapPin } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { RESUME_DOWNLOAD_URL } from '../services/api.js';
import { AntigravityCard, AntigravityMagnetic, AntigravityFloat } from '../components/AntigravityMotion.jsx';
import { AntigravityDotsCanvas } from '../components/AntigravityDotsCanvas.jsx';
import { DynamicIcon } from '../utils/iconMap.jsx';
import { getOptimizedImageUrl } from '../utils/cloudinaryUrl.js';
import { wordRevealContainer, wordRevealItem, fadeUpVariant } from '../animations/motionVariants.js';

gsap.registerPlugin(ScrollTrigger);

export const HeroSection = () => {
  const { data } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const shapesRef = useRef(null);

  const hero = data?.hero;
  const profile = data?.profile;
  const settings = data?.settings;
  const socialLinks = data?.socialLinks || [];

  const parallaxEnabled = settings?.themeConfig?.enableParallax !== false && !shouldReduceMotion;

  useEffect(() => {
    if (!parallaxEnabled || !shapesRef.current || window.innerWidth < 768) return undefined;

    const ctx = gsap.context(() => {
      gsap.to('.hero-parallax-shape', {
        y: -40,
        rotation: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [parallaxEnabled]);

  if (!hero) return null;

  const headingWords = (hero.heading || '').trim().split(/\s+/).filter(Boolean);
  const heroImageUrl = hero.profileImage?.url || profile?.profilePhoto?.url || '';
  const heroImageAlt = hero.profileImage?.alt || profile?.name || 'Profile portrait';
  const customSecondaryUrl = hero.secondaryCtaDestination?.trim();
  const hasResume = Boolean(profile?.resume?.url);
  const resumeHref = customSecondaryUrl || (hasResume ? RESUME_DOWNLOAD_URL : '');
  const isBackendResumeDownload = !customSecondaryUrl && hasResume;
  const showGrid = hero.decorativeSettings?.showGrid !== false;
  const showShapes = hero.decorativeSettings?.showShapes !== false;

  const handlePrimaryCta = () => {
    const dest = hero.primaryCtaDestination || '#projects';
    if (dest.startsWith('#')) {
      document.getElementById(dest.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    } else if (dest.startsWith('http')) {
      window.open(dest, '_blank', 'noopener,noreferrer');
    } else {
      window.location.assign(dest);
    }
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative overflow-hidden py-12 md:py-20 lg:py-24 border-b-[3px] border-[#14213D]"
    >
      {/* Interactive Antigravity Dots Field */}
      {showGrid && <AntigravityDotsCanvas spacing={28} influenceRadius={185} />}

      {/* Decorative Geometric Elements */}
      {showShapes && (
        <div ref={shapesRef} aria-hidden="true" className="pointer-events-none">
          <div className="hero-parallax-shape hidden md:block absolute top-12 right-[8%] w-20 h-20 bg-[#FFFFFF] border-[2.5px] border-[#14213D] rounded-[14.4px] shadow-[4px_4px_0_#14213D] rotate-12" />
          <div className="hero-parallax-shape hidden lg:block absolute bottom-16 left-[4%] w-12 h-12 bg-[#14213D] rounded-[8px] -rotate-6" />
          <div className="hero-parallax-shape hidden md:block absolute bottom-12 right-[44%] w-10 h-10 bg-[#FFFFFF] border-[2.5px] border-[#14213D] rounded-full shadow-[2px_2px_0_#14213D]" />
        </div>
      )}

      <div className="pg-container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Side */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              {hero.badgeText && (
                <motion.span
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="pg-badge bg-[#FFFFFF] text-[#14213D] uppercase tracking-wider"
                >
                  {hero.badgeText}
                </motion.span>
              )}

              {profile?.availabilityText && (
                <motion.span
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.08 }}
                  className="pg-badge bg-[#14213D] text-[#FFFFFF]"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80] inline-block" />
                  <span>{profile.availabilityText}</span>
                </motion.span>
              )}
            </div>

            {/* Oversized Anton Heading with Word Reveal */}
            <motion.h1
              variants={wordRevealContainer}
              initial={shouldReduceMotion ? false : 'hidden'}
              animate="visible"
              className="pg-display-hero text-[#14213D] flex flex-wrap gap-x-4 gap-y-1"
            >
              {headingWords.map((word, idx) => (
                <motion.span
                  key={`${word}-${idx}`}
                  variants={wordRevealItem}
                  className="inline-block"
                >
                  {word}
                </motion.span>
              ))}
            </motion.h1>

            {hero.subtitle && (
              <motion.p
                variants={fadeUpVariant}
                initial={shouldReduceMotion ? false : 'hidden'}
                animate="visible"
                custom={0.18}
                className="inline-block bg-[#FFFFFF] border-[2.5px] border-[#14213D] rounded-[11.2px] px-4 py-2 shadow-[4px_4px_0_#14213D] font-extrabold text-lg sm:text-xl md:text-2xl tracking-wide text-[#14213D]"
              >
                {hero.subtitle}
              </motion.p>
            )}

            {hero.description && (
              <motion.p
                variants={fadeUpVariant}
                initial={shouldReduceMotion ? false : 'hidden'}
                animate="visible"
                custom={0.26}
                className="text-base md:text-lg text-[#14213D]/85 max-w-2xl leading-relaxed font-medium"
              >
                {hero.description}
              </motion.p>
            )}

            {/* CTAs */}
            <motion.div
              variants={fadeUpVariant}
              initial={shouldReduceMotion ? false : 'hidden'}
              animate="visible"
              custom={0.34}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              {hero.primaryCtaLabel && (
                <AntigravityMagnetic strength={8}>
                  <button
                    type="button"
                    onClick={handlePrimaryCta}
                    className="pg-btn pg-btn-primary text-base px-6 py-3.5"
                  >
                    <span>{hero.primaryCtaLabel}</span>
                    <ArrowDownRight className="w-5 h-5" />
                  </button>
                </AntigravityMagnetic>
              )}

              {hero.secondaryCtaLabel && resumeHref && (
                <AntigravityMagnetic strength={8}>
                  <a
                    href={resumeHref}
                    {...(isBackendResumeDownload
                      ? { download: true }
                      : { target: '_blank', rel: 'noopener noreferrer' })}
                    className="pg-btn pg-btn-surface text-base px-6 py-3.5"
                  >
                    <Download className="w-5 h-5" />
                    <span>{hero.secondaryCtaLabel}</span>
                  </a>
                </AntigravityMagnetic>
              )}
            </motion.div>

            {/* Socials & Location */}
            {(socialLinks.length > 0 || profile?.location) && (
              <motion.div
                variants={fadeUpVariant}
                initial={shouldReduceMotion ? false : 'hidden'}
                animate="visible"
                custom={0.42}
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                {socialLinks.map((link) => (
                  <AntigravityMagnetic key={link._id} strength={7} liftY={-4}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label || link.platform}
                      title={link.label || link.platform}
                      className="w-11 h-11 rounded-[11.2px] bg-[#FFFFFF] border-[2.5px] border-[#14213D] shadow-[2px_2px_0_#14213D] hover:shadow-[4px_4px_0_#14213D] transition-shadow flex items-center justify-center text-[#14213D]"
                    >
                      <DynamicIcon name={link.icon || link.platform} className="w-5 h-5" />
                    </a>
                  </AntigravityMagnetic>
                ))}

                {profile?.location && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-[#14213D]">
                    <MapPin className="w-4 h-4" />
                    {profile.location}
                  </span>
                )}
              </motion.div>
            )}
          </div>

          {/* Right Side — Geometric Composition & Profile Visual */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[420px]"
            >
              {/* Main Frame */}
              <AntigravityCard
                tiltStrength={8}
                liftY={-8}
                className="relative bg-[#FFFFFF] border-[3px] border-[#14213D] rounded-[17.6px] shadow-[8px_8px_0_#FF5A1F] hover:shadow-[12px_12px_0_#FF5A1F] transition-shadow p-4 sm:p-5"
              >
                <div className="aspect-[4/4.3] w-full rounded-[11.2px] border-[2.5px] border-[#14213D] overflow-hidden bg-[#FFD23F]/45 flex items-center justify-center relative">
                  {heroImageUrl ? (
                    <img
                      src={getOptimizedImageUrl(heroImageUrl, 900)}
                      alt={heroImageAlt}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full pg-grid-pattern flex flex-col items-center justify-center p-6 text-center gap-4">
                      <div className="w-28 h-28 rounded-[14.4px] bg-[#FFFFFF] border-[3px] border-[#14213D] shadow-[4px_4px_0_#14213D] flex items-center justify-center">
                        <span className="font-display text-6xl text-[#14213D]">
                          {profile?.monogram || (profile?.name ? profile.name.slice(0, 2).toUpperCase() : '')}
                        </span>
                      </div>
                      {profile?.title && (
                        <span className="pg-badge bg-[#FFFFFF] text-[#14213D]">
                          {profile.title}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Bottom Card Bar */}
                {profile?.name && (
                  <div className="mt-4 flex items-center justify-between gap-3 pt-1">
                    <div>
                      <p className="font-extrabold text-base text-[#14213D] leading-tight">
                        {profile.name}
                      </p>
                      {profile.title && (
                        <p className="text-xs font-semibold text-[#4A5370]">{profile.title}</p>
                      )}
                    </div>
                    {profile.yearsOfExperience !== null && profile.yearsOfExperience !== undefined && (
                      <span className="pg-badge bg-[#FFD23F] text-[#14213D] shrink-0">
                        {profile.yearsOfExperience}+ YRS
                      </span>
                    )}
                  </div>
                )}
              </AntigravityCard>

              {/* Floating Technology Badges */}
              {(hero.floatingBadges || []).slice(0, 3).map((badge, index) => {
                const positions = [
                  '-top-4 -left-4 sm:-left-6',
                  'top-1/2 -right-3 sm:-right-6 -translate-y-1/2',
                  '-bottom-4 left-6',
                ];
                const bgClass =
                  badge.colorVariant === 'navy'
                    ? 'bg-[#14213D] text-[#FFFFFF]'
                    : badge.colorVariant === 'yellow'
                    ? 'bg-[#FFD23F] text-[#14213D]'
                    : 'bg-[#FFFFFF] text-[#14213D]';

                return (
                  <motion.div
                    key={`${badge.label}-${index}`}
                    initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.35 + index * 0.1 }}
                    className={`hidden sm:block absolute ${positions[index]} z-20`}
                  >
                    <AntigravityFloat duration={4.2 + index * 0.6} delay={index * 0.4} amplitude={6}>
                      <div
                        className={`${bgClass} border-[2.5px] border-[#14213D] rounded-[11.2px] px-3.5 py-2 shadow-[4px_4px_0_#14213D] flex items-center gap-2 text-xs font-extrabold cursor-default`}
                      >
                        <DynamicIcon name={badge.icon} className="w-4 h-4" />
                        <span>{badge.label}</span>
                      </div>
                    </AntigravityFloat>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

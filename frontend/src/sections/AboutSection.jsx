import { motion, useReducedMotion } from 'framer-motion';
import { Download, GraduationCap, Target, Sparkles } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { RESUME_DOWNLOAD_URL } from '../services/api.js';
import { AntigravityCard, AntigravityMagnetic } from '../components/AntigravityMotion.jsx';
import { SectionHeader } from '../components/SectionHeader.jsx';
import { getOptimizedImageUrl } from '../utils/cloudinaryUrl.js';
import { fadeUpVariant, staggerContainer, cardEntrance } from '../animations/motionVariants.js';

export const AboutSection = () => {
  const { data } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();

  const about = data?.about;
  const profile = data?.profile;

  if (!about) return null;

  const imageUrl = about.profileImage?.url || profile?.profilePhoto?.url || '';
  const hasResume = Boolean(profile?.resume?.url);
  const years = about.yearsOfExperience ?? profile?.yearsOfExperience;

  return (
    <section id="about" className="bg-[#FFFFFF] py-16 md:py-24 border-b-[3px] border-[#14213D]">
      <div className="pg-container">
        <SectionHeader
          badge={about.sectionLabel || 'ABOUT'}
          title={about.headline}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Editorial Bio + Resume */}
          <motion.div
            variants={fadeUpVariant}
            initial={shouldReduceMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="pg-card p-6 sm:p-8 space-y-4">
              {about.biography.split('\n\n').map((para, index) => (
                <p
                  key={index}
                  className="text-base md:text-lg text-[#14213D]/90 leading-relaxed"
                >
                  {para}
                </p>
              ))}

              {hasResume && (
                <div className="pt-4">
                  <AntigravityMagnetic strength={7}>
                    <a
                      href={RESUME_DOWNLOAD_URL}
                      download
                      className="pg-btn pg-btn-accent"
                    >
                      <Download className="w-4 h-4" />
                      <span>{about.resumeCtaLabel || 'Download Resume'}</span>
                    </a>
                  </AntigravityMagnetic>
                </div>
              )}
            </div>

            {/* Highlights & Years */}
            {((about.highlights && about.highlights.length > 0) || (years !== null && years !== undefined)) && (
              <motion.div
                variants={staggerContainer}
                initial={shouldReduceMotion ? false : 'hidden'}
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
              >
                {years !== null && years !== undefined && (
                  <motion.div
                    variants={cardEntrance}
                    className="bg-[#FFD23F] border-[2.5px] border-[#14213D] rounded-[14.4px] shadow-[4px_4px_0_#14213D] p-5"
                  >
                    <p className="font-display text-4xl text-[#14213D]">{years}+</p>
                    <p className="text-sm font-bold text-[#14213D] mt-1">Years Building</p>
                  </motion.div>
                )}

                {(about.highlights || []).map((item, idx) => (
                  <motion.div
                    key={`${item.label}-${idx}`}
                    variants={cardEntrance}
                    className="pg-card p-5"
                  >
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#4A5370]">
                      {item.label}
                    </p>
                    <p className="text-base font-extrabold text-[#14213D] mt-1.5">{item.value}</p>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </motion.div>

          {/* Right Column: Image + Education + Goals + Interests */}
          <motion.div
            variants={staggerContainer}
            initial={shouldReduceMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="lg:col-span-5 space-y-5"
          >
            {imageUrl && (
              <motion.div variants={cardEntrance}>
                <AntigravityCard
                  tiltStrength={6}
                  liftY={-6}
                  className="bg-[#FFD23F] border-[2.5px] border-[#14213D] rounded-[17.6px] shadow-[5px_5px_0_#14213D] p-3"
                >
                  <img
                    src={getOptimizedImageUrl(imageUrl, 800)}
                    alt={about.profileImage?.alt || profile?.name || 'About portrait'}
                    loading="lazy"
                    className="w-full h-72 object-cover rounded-[11.2px] border-2 border-[#14213D]"
                  />
                </AntigravityCard>
              </motion.div>
            )}

            {about.educationSummary && (
              <motion.div variants={cardEntrance} className="pg-card p-5 space-y-2">
                <div className="flex items-center gap-2.5 text-[#14213D]">
                  <div className="w-9 h-9 rounded-[8px] bg-[#FFD23F] border-2 border-[#14213D] flex items-center justify-center">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <h3 className="pg-card-heading">Education</h3>
                </div>
                <p className="text-sm md:text-base text-[#4A5370] leading-relaxed">
                  {about.educationSummary}
                </p>
              </motion.div>
            )}

            {about.careerGoals && (
              <motion.div variants={cardEntrance} className="pg-card p-5 space-y-2">
                <div className="flex items-center gap-2.5 text-[#14213D]">
                  <div className="w-9 h-9 rounded-[8px] bg-[#FFD23F] border-2 border-[#14213D] flex items-center justify-center">
                    <Target className="w-5 h-5" />
                  </div>
                  <h3 className="pg-card-heading">Career Focus</h3>
                </div>
                <p className="text-sm md:text-base text-[#4A5370] leading-relaxed">
                  {about.careerGoals}
                </p>
              </motion.div>
            )}

            {about.interests && about.interests.length > 0 && (
              <motion.div variants={cardEntrance} className="pg-card p-5 space-y-3">
                <div className="flex items-center gap-2.5 text-[#14213D]">
                  <div className="w-9 h-9 rounded-[8px] bg-[#FFD23F] border-2 border-[#14213D] flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="pg-card-heading">Interests</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {about.interests.map((interest, idx) => (
                    <span
                      key={`${interest}-${idx}`}
                      className="pg-badge bg-[#FFD23F]/40 text-[#14213D]"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

import { useState, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { AntigravityCard } from '../components/AntigravityMotion.jsx';
import { AntigravityDotsCanvas } from '../components/AntigravityDotsCanvas.jsx';
import { SectionHeader } from '../components/SectionHeader.jsx';
import { EmptyState } from '../components/StateViews.jsx';
import { DynamicIcon } from '../utils/iconMap.jsx';

export const SkillsSection = () => {
  const { data } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const skills = data?.skills || [];
  const sectionCopy = data?.settings?.sectionCopy;

  const categories = useMemo(() => {
    const present = Array.from(new Set(skills.map((s) => s.category)));
    return ['All', ...present];
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (selectedCategory === 'All') return skills;
    return skills.filter((s) => s.category === selectedCategory);
  }, [skills, selectedCategory]);

  return (
    <section id="skills" className="relative overflow-hidden bg-[#FFD23F] py-16 md:py-24 border-b-[3px] border-[#14213D]">
      <AntigravityDotsCanvas spacing={32} influenceRadius={165} baseAlpha={0.16} />
      <div className="pg-container relative z-10">
        <SectionHeader
          badge="SKILLS & STACK"
          title={sectionCopy?.skillsTitle || 'SKILLS'}
          subtitle={sectionCopy?.skillsSubtitle}
        />

        {skills.length === 0 ? (
          <EmptyState
            title="No skills listed yet"
            description="Skills added from the admin dashboard will appear here automatically."
          />
        ) : (
          <>
            {/* Category Filter Tabs */}
            <div className="flex flex-wrap gap-2.5 mb-8" role="tablist" aria-label="Skill categories">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(cat)}
                    className={`pg-btn text-xs sm:text-sm ${
                      isActive ? 'pg-btn-primary' : 'pg-btn-surface'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Responsive Skills Grid */}
            <motion.div
              layout={!shouldReduceMotion}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
            >
              <AnimatePresence mode="popLayout">
                {filteredSkills.map((skill) => (
                  <motion.div
                    key={skill._id}
                    layout={!shouldReduceMotion}
                    initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.25 }}
                  >
                    <AntigravityCard
                      tiltStrength={7}
                      liftY={-6}
                      className="pg-card pg-card-interactive p-5 flex items-start gap-4 h-full"
                    >
                      <div className="w-12 h-12 shrink-0 rounded-[11.2px] bg-[#FFD23F] border-2 border-[#14213D] shadow-[2px_2px_0_#14213D] flex items-center justify-center overflow-hidden">
                        {skill.iconUrl ? (
                          <img
                            src={skill.iconUrl}
                            alt={skill.name}
                            loading="lazy"
                            className="w-7 h-7 object-contain"
                          />
                        ) : (
                          <DynamicIcon name={skill.icon} className="w-6 h-6 text-[#14213D]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-extrabold text-base text-[#14213D] truncate">
                          {skill.name}
                        </h3>
                        <p className="text-xs font-medium text-[#4A5370] mt-0.5 truncate">
                          {skill.category}
                        </p>
                        {skill.proficiency && (
                          <span className="inline-block mt-2 px-2.5 py-0.5 text-[11px] font-extrabold bg-[#14213D] text-[#FFFFFF] rounded-[8px]">
                            {skill.proficiency}
                          </span>
                        )}
                      </div>
                    </AntigravityCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
};

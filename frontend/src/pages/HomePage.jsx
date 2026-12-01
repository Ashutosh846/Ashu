import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { PortfolioSkeleton, ErrorState, EmptyState } from '../components/StateViews.jsx';
import { HeroSection } from '../sections/HeroSection.jsx';
import { AboutSection } from '../sections/AboutSection.jsx';
import { SkillsSection } from '../sections/SkillsSection.jsx';
import { ProjectsSection } from '../sections/ProjectsSection.jsx';
import { ExperienceSection } from '../sections/ExperienceSection.jsx';
import { ServicesSection } from '../sections/ServicesSection.jsx';
import { ContactSection } from '../sections/ContactSection.jsx';
import { pageTransition } from '../animations/motionVariants.js';

export const HomePage = () => {
  const { data, loading, error, refresh } = usePortfolio();
  const location = useLocation();

  useEffect(() => {
    if (!loading && location.hash) {
      const targetId = location.hash.slice(1);
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [loading, location.hash]);

  if (loading) return <PortfolioSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;

  const hasAnyContent =
    data?.hero ||
    data?.about ||
    (data?.skills && data.skills.length > 0) ||
    (data?.projects && data.projects.length > 0);

  if (!hasAnyContent) {
    return (
      <div className="pg-container py-20">
        <EmptyState
          title="Portfolio content has not been configured yet"
          description="Sign in to the Admin Dashboard (/admin) or run the backend seed script to populate your portfolio sections."
          action={
            <a href="/admin" className="pg-btn pg-btn-primary mt-2">
              Open Admin Dashboard
            </a>
          }
        />
      </div>
    );
  }

  return (
    <motion.div
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <HeroSection />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <ExperienceSection />
      <ServicesSection />
      <ContactSection />
    </motion.div>
  );
};

import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Github, Star, Layers } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { publicApi } from '../services/portfolioApi.js';
import { AntigravityCard } from '../components/AntigravityMotion.jsx';
import { SectionHeader } from '../components/SectionHeader.jsx';
import { EmptyState } from '../components/StateViews.jsx';
import { getOptimizedImageUrl } from '../utils/cloudinaryUrl.js';
import { cardEntrance } from '../animations/motionVariants.js';

const PAGE_SIZE = 6;

export const ProjectsSection = () => {
  const { data } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();

  const sectionCopy = data?.settings?.sectionCopy;
  const initialProjects = data?.projects || [];

  const [projects, setProjects] = useState(initialProjects.slice(0, PAGE_SIZE));
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialProjects.length > PAGE_SIZE);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const cats = Array.from(new Set(initialProjects.map((p) => p.category).filter(Boolean)));
    setCategories(['All', ...cats]);
    if (selectedCategory === 'All') {
      setProjects(initialProjects.slice(0, PAGE_SIZE));
      setHasMore(initialProjects.length > PAGE_SIZE);
      setPage(1);
    }
  }, [initialProjects, selectedCategory]);

  const fetchFiltered = useCallback(async (category, pageNum, append = false) => {
    setLoading(true);
    try {
      const res = await publicApi.getProjects({
        category: category === 'All' ? undefined : category,
        page: pageNum,
        limit: PAGE_SIZE,
      });
      setProjects((prev) => (append ? [...prev, ...(res.data || [])] : res.data || []));
      setHasMore(Boolean(res.pagination?.hasMore));
      if (Array.isArray(res.categories)) {
        setCategories(['All', ...res.categories]);
      }
    } catch {
      // keep existing items on transient failure
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setPage(1);
    fetchFiltered(cat, 1, false);
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchFiltered(selectedCategory, nextPage, true);
  };

  return (
    <section id="projects" className="bg-[#FFFFFF] py-16 md:py-24 border-b-[3px] border-[#14213D]">
      <div className="pg-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <SectionHeader
            badge="PORTFOLIO"
            title={sectionCopy?.projectsTitle || 'PROJECTS'}
            subtitle={sectionCopy?.projectsSubtitle}
          />
          <Link to="/projects" className="pg-btn pg-btn-surface self-start md:self-auto mb-4">
            <span>All Projects</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {initialProjects.length === 0 && projects.length === 0 ? (
          <EmptyState
            title="No published projects yet"
            description="Add and publish projects from the admin dashboard to showcase your work here."
          />
        ) : (
          <>
            {/* Category Filter */}
            {categories.length > 1 && (
              <div className="flex flex-wrap gap-2.5 mb-10" role="tablist" aria-label="Project categories">
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleCategoryChange(cat)}
                      className={`pg-btn text-xs sm:text-sm ${
                        isActive ? 'pg-btn-primary' : 'pg-btn-accent'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Project Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {projects.map((project) => (
                <motion.div
                  key={project._id}
                  variants={cardEntrance}
                  initial={shouldReduceMotion ? false : 'hidden'}
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  className="flex"
                >
                  <AntigravityCard
                    tiltStrength={6}
                    liftY={-8}
                    className={`flex flex-col w-full overflow-hidden ${
                      project.isFeatured ? 'pg-card-featured' : 'pg-card pg-card-interactive'
                    }`}
                  >
                  {/* Cover Visual */}
                  <Link
                    to={`/projects/${project.slug}`}
                    className="group relative block aspect-[16/10] bg-[#FFD23F] border-b-[2.5px] border-[#14213D] overflow-hidden"
                  >
                    {project.coverImage?.url ? (
                      <img
                        src={getOptimizedImageUrl(project.coverImage.url, 900)}
                        alt={project.coverImage.alt || project.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full pg-grid-pattern flex flex-col items-center justify-center p-6 text-center gap-2">
                        <div className="w-14 h-14 rounded-[11.2px] bg-[#FFFFFF] border-2 border-[#14213D] shadow-[3px_3px_0_#14213D] flex items-center justify-center">
                          <Layers className="w-7 h-7 text-[#14213D]" />
                        </div>
                        <span className="font-display text-2xl text-[#14213D] tracking-wide">
                          {project.title}
                        </span>
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                      <span className="pg-badge bg-[#FFFFFF] text-[#14213D] text-xs">
                        {project.category}
                      </span>
                      {project.isFeatured && (
                        <span className="pg-badge bg-[#14213D] text-[#FFD23F] text-xs">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          Featured
                        </span>
                      )}
                    </div>
                  </Link>

                  {/* Body */}
                  <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <Link to={`/projects/${project.slug}`} className="hover:underline">
                          <h3 className="pg-card-heading text-[#14213D]">{project.title}</h3>
                        </Link>
                        {project.projectDate && (
                          <span className="text-xs font-bold text-[#4A5370] shrink-0 pt-1">
                            {project.projectDate}
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-[#4A5370] leading-relaxed line-clamp-3">
                        {project.shortDescription}
                      </p>

                      {project.techStack && project.techStack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {project.techStack.slice(0, 5).map((tech, idx) => (
                            <span
                              key={`${tech}-${idx}`}
                              className="px-2.5 py-1 text-xs font-bold bg-[#FFD23F]/45 text-[#14213D] border border-[#14213D] rounded-[8px]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-3 border-t-2 border-[#14213D]/15 flex items-center justify-between gap-2">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="pg-btn pg-btn-accent text-xs px-4 py-2"
                      >
                        <span>View Project</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>

                      <div className="flex items-center gap-2">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} GitHub repository`}
                            className="w-11 h-11 rounded-[8px] bg-[#FFFFFF] border-2 border-[#14213D] shadow-[2px_2px_0_#14213D] hover:bg-[#FFD23F] transition-colors flex items-center justify-center text-[#14213D]"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} live demo`}
                            className="w-11 h-11 rounded-[8px] bg-[#14213D] border-2 border-[#14213D] shadow-[2px_2px_0_#14213D] hover:bg-[#4A5370] transition-colors flex items-center justify-center text-[#FFFFFF]"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                  </AntigravityCard>
                </motion.div>
              ))}
            </div>

            {/* Load More Pagination */}
            {hasMore && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="pg-btn pg-btn-primary px-8"
                >
                  {loading ? 'Loading...' : 'Load More Projects'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

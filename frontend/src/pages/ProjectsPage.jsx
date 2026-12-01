import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, ArrowUpRight, Github, ExternalLink, Star, Layers } from 'lucide-react';
import { publicApi } from '../services/portfolioApi.js';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { AntigravityCard } from '../components/AntigravityMotion.jsx';
import { SectionHeader } from '../components/SectionHeader.jsx';
import { EmptyState, ErrorState } from '../components/StateViews.jsx';
import { getOptimizedImageUrl } from '../utils/cloudinaryUrl.js';

export const ProjectsPage = () => {
  const { data } = usePortfolio();
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProjects = useCallback(async (category, pageNum, append = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await publicApi.getProjects({
        category: category === 'All' ? undefined : category,
        page: pageNum,
        limit: 9,
      });
      setProjects((prev) => (append ? [...prev, ...(res.data || [])] : res.data || []));
      setHasMore(Boolean(res.pagination?.hasMore));
      if (Array.isArray(res.categories)) {
        setCategories(['All', ...res.categories]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects('All', 1, false);
  }, [loadProjects]);

  const handleCategory = (cat) => {
    setSelectedCategory(cat);
    setPage(1);
    loadProjects(cat, 1, false);
  };

  return (
    <div className="bg-[#FFFFFF] min-h-[80vh] py-12 md:py-20">
      <Helmet>
        <title>Projects | {data?.settings?.siteTitle || 'Portfolio'}</title>
      </Helmet>

      <div className="pg-container">
        <Link to="/" className="pg-btn pg-btn-accent mb-8">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        <SectionHeader
          badge="ARCHIVE"
          title={data?.settings?.sectionCopy?.projectsTitle || 'ALL PROJECTS'}
          subtitle={data?.settings?.sectionCopy?.projectsSubtitle}
        />

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2.5 mb-10">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategory(cat)}
                className={`pg-btn text-xs sm:text-sm ${
                  selectedCategory === cat ? 'pg-btn-primary' : 'pg-btn-accent'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {error && <ErrorState message={error} onRetry={() => loadProjects(selectedCategory, page)} />}

        {!error && loading && projects.length === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="pg-skeleton h-96 rounded-[14.4px]" />
            ))}
          </div>
        )}

        {!error && !loading && projects.length === 0 && (
          <EmptyState
            title="No projects match this filter"
            description="Try selecting another category or publish new projects from the admin dashboard."
          />
        )}

        {projects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {projects.map((project) => (
              <AntigravityCard
                key={project._id}
                tiltStrength={6}
                liftY={-8}
                className={`flex flex-col overflow-hidden ${
                  project.isFeatured ? 'pg-card-featured' : 'pg-card pg-card-interactive'
                }`}
              >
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
                      <Layers className="w-8 h-8 text-[#14213D]" />
                      <span className="font-display text-2xl text-[#14213D]">{project.title}</span>
                    </div>
                  )}

                  <div className="absolute top-3 left-3 flex gap-2">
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

                <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                  <div className="space-y-2.5">
                    <Link to={`/projects/${project.slug}`} className="hover:underline">
                      <h2 className="pg-card-heading text-[#14213D]">{project.title}</h2>
                    </Link>
                    <p className="text-sm text-[#4A5370] leading-relaxed">
                      {project.shortDescription}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(project.techStack || []).slice(0, 5).map((tech, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-0.5 text-xs font-bold bg-[#FFD23F]/45 border border-[#14213D] rounded-[8px]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t-2 border-[#14213D]/15 flex items-center justify-between">
                    <Link to={`/projects/${project.slug}`} className="pg-btn pg-btn-accent text-xs px-4 py-2">
                      <span>View Project</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                    <div className="flex gap-2">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} GitHub`}
                          className="w-10 h-10 rounded-[8px] border-2 border-[#14213D] flex items-center justify-center hover:bg-[#FFD23F]"
                        >
                          <Github className="w-4 h-4" />
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} Live Demo`}
                          className="w-10 h-10 rounded-[8px] border-2 border-[#14213D] bg-[#14213D] text-[#FFFFFF] flex items-center justify-center"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </AntigravityCard>
            ))}
          </div>
        )}

        {hasMore && (
          <div className="mt-12 text-center">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                const next = page + 1;
                setPage(next);
                loadProjects(selectedCategory, next, true);
              }}
              className="pg-btn pg-btn-primary px-8"
            >
              {loading ? 'Loading...' : 'Load More Projects'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

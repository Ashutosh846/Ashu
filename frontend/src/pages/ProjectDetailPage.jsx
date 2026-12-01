import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, ExternalLink, Github, Star, X } from 'lucide-react';
import { publicApi } from '../services/portfolioApi.js';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { ErrorState } from '../components/StateViews.jsx';
import { getOptimizedImageUrl } from '../utils/cloudinaryUrl.js';
import { pageTransition } from '../animations/motionVariants.js';

export const ProjectDetailPage = () => {
  const { slug } = useParams();
  const { data } = usePortfolio();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lightboxImg, setLightboxImg] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setLoading(true);
    setError(null);

    publicApi
      .getProjectBySlug(slug)
      .then((res) => setProject(res))
      .catch((err) => setError(err.response?.data?.message || 'Project not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="bg-[#FFD23F] py-16">
        <div className="pg-container space-y-6">
          <div className="pg-skeleton h-10 w-36" />
          <div className="pg-skeleton h-16 w-2/3" />
          <div className="pg-skeleton h-[420px] w-full rounded-[17.6px]" />
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="bg-[#FFD23F] py-12">
        <div className="pg-container">
          <Link to="/projects" className="pg-btn pg-btn-surface mb-6">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Projects</span>
          </Link>
          <ErrorState message={error || 'Project could not be found.'} />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
      className="bg-[#FFD23F] py-12 md:py-20"
    >
      <Helmet>
        <title>
          {project.title} | {data?.settings?.siteTitle || 'Portfolio'}
        </title>
        <meta name="description" content={project.shortDescription} />
      </Helmet>

      <div className="pg-container space-y-10">
        <Link to="/#projects" className="pg-btn pg-btn-surface">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </Link>

        {/* Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="pg-badge bg-[#FFFFFF] text-[#14213D]">{project.category}</span>
            {project.isFeatured && (
              <span className="pg-badge bg-[#14213D] text-[#FFD23F]">
                <Star className="w-3.5 h-3.5 fill-current" />
                Featured Project
              </span>
            )}
            {project.projectDate && (
              <span className="pg-badge bg-[#FFFFFF] text-[#14213D]">
                <Calendar className="w-3.5 h-3.5" />
                {project.projectDate}
              </span>
            )}
          </div>

          <h1 className="pg-display-section text-[#14213D]">{project.title}</h1>
          <p className="text-lg md:text-xl font-medium text-[#14213D]/85 max-w-3xl">
            {project.shortDescription}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pg-btn pg-btn-primary"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Live Demo</span>
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pg-btn pg-btn-surface"
              >
                <Github className="w-4 h-4" />
                <span>Source Code</span>
              </a>
            )}
          </div>
        </div>

        {/* Cover Image */}
        {project.coverImage?.url && (
          <div className="bg-[#FFFFFF] border-[3px] border-[#14213D] rounded-[17.6px] shadow-[8px_8px_0_#FF5A1F] p-3">
            <img
              src={getOptimizedImageUrl(project.coverImage.url, 1400)}
              alt={project.coverImage.alt || project.title}
              className="w-full max-h-[540px] object-cover rounded-[11.2px] border-2 border-[#14213D]"
            />
          </div>
        )}

        {/* Details & Tech Stack */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 pg-card p-6 sm:p-8 space-y-4">
            <h2 className="pg-display-small text-[#14213D]">PROJECT OVERVIEW</h2>
            <div className="space-y-4 text-base md:text-lg text-[#14213D]/90 leading-relaxed whitespace-pre-line">
              {project.detailedDescription}
            </div>
          </div>

          <div className="lg:col-span-4 pg-card p-6 space-y-4">
            <h2 className="pg-card-heading text-[#14213D]">Technology Stack</h2>
            {project.techStack && project.techStack.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech, idx) => (
                  <span key={idx} className="pg-badge bg-[#FFD23F] text-[#14213D]">
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#4A5370]">No technologies listed.</p>
            )}
          </div>
        </div>

        {/* Gallery */}
        {project.galleryImages && project.galleryImages.length > 0 && (
          <div className="space-y-5">
            <h2 className="pg-display-small text-[#14213D]">GALLERY</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {project.galleryImages.map((img, idx) => (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setLightboxImg(img)}
                  className="pg-card pg-card-interactive p-2.5 text-left cursor-pointer"
                >
                  <img
                    src={getOptimizedImageUrl(img.url, 800)}
                    alt={img.caption || `${project.title} screenshot ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-56 object-cover rounded-[8px] border-2 border-[#14213D]"
                  />
                  {img.caption && (
                    <p className="mt-2 text-xs font-bold text-[#4A5370]">{img.caption}</p>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-[#14213D]/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#FFFFFF] border-[3px] border-[#14213D] rounded-[17.6px] p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              aria-label="Close image preview"
              className="absolute -top-4 -right-4 w-10 h-10 rounded-full bg-[#FFD23F] border-2 border-[#14213D] flex items-center justify-center shadow-[2px_2px_0_#14213D]"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxImg.url}
              alt={lightboxImg.caption || project.title}
              className="w-full max-h-[80vh] object-contain rounded-[11.2px]"
            />
            {lightboxImg.caption && (
              <p className="mt-2 text-sm font-bold text-[#14213D] px-2">{lightboxImg.caption}</p>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

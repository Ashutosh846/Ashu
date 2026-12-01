import { ArrowUp } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { DynamicIcon } from '../utils/iconMap.jsx';

export const Footer = () => {
  const { data } = usePortfolio();
  const navigate = useNavigate();
  const location = useLocation();

  const settings = data?.settings;
  const profile = data?.profile;
  const socialLinks = data?.socialLinks || [];

  const navItems = (settings?.navigationItems || [])
    .filter((item) => item.isVisible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const monogram = profile?.monogram || (profile?.name ? profile.name.slice(0, 2).toUpperCase() : '');
  const currentYear = new Date().getFullYear();

  const handleNav = (item) => {
    if (item.isExternal) {
      window.open(item.target, '_blank', 'noopener,noreferrer');
      return;
    }
    if (item.target.startsWith('#')) {
      if (location.pathname !== '/') {
        navigate(`/${item.target}`);
        return;
      }
      document.getElementById(item.target.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate(item.target);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#14213D] text-[#FFFFFF] border-t-[3px] border-[#14213D]">
      <div className="pg-container py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#FFFFFF]/20">
          {/* Identity */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              {monogram && (
                <span className="w-12 h-12 rounded-[11.2px] bg-[#FFD23F] border-2 border-[#FFFFFF] flex items-center justify-center font-display text-2xl text-[#14213D]">
                  {monogram}
                </span>
              )}
              <div>
                {profile?.name && (
                  <p className="font-display text-2xl tracking-wide text-[#FFFFFF]">
                    {profile.name}
                  </p>
                )}
                {profile?.title && (
                  <p className="text-sm text-[#FFD23F] font-semibold">{profile.title}</p>
                )}
              </div>
            </div>
            {settings?.footerIntro && (
              <p className="text-sm md:text-base text-[#FFFFFF]/75 max-w-md leading-relaxed">
                {settings.footerIntro}
              </p>
            )}
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#FFD23F] mb-4">
              Navigation
            </h3>
            <ul className="grid grid-cols-2 gap-2.5">
              {navItems.map((item) => (
                <li key={`footer-${item.label}-${item.target}`}>
                  <button
                    type="button"
                    onClick={() => handleNav(item)}
                    className="text-sm text-[#FFFFFF]/80 hover:text-[#FFD23F] transition-colors py-1 text-left cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Socials & Back to top */}
          <div className="md:col-span-3 flex flex-col justify-between gap-6">
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#FFD23F] mb-4">
                Connect
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {socialLinks.map((link) => (
                  <a
                    key={link._id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label || link.platform}
                    className="w-11 h-11 rounded-[11.2px] bg-[#FFFFFF] text-[#14213D] border-2 border-[#FFFFFF] hover:bg-[#FFD23F] transition-colors flex items-center justify-center"
                  >
                    <DynamicIcon name={link.icon || link.platform} className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="pg-btn pg-btn-accent self-start md:self-end"
              aria-label="Back to top"
            >
              <ArrowUp className="w-4 h-4" />
              <span>Back to Top</span>
            </button>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#FFFFFF]/70">
          <p>
            &copy; {currentYear}{' '}
            {settings?.footerCopyrightName || profile?.name || ''}. All rights reserved.
          </p>
          {profile?.location && <p>{profile.location}</p>}
        </div>
      </div>
    </footer>
  );
};

import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { Navbar } from '../components/Navbar.jsx';
import { Footer } from '../components/Footer.jsx';
import { ScrollProgressBar } from '../components/ScrollProgressBar.jsx';
import { Preloader } from '../components/Preloader.jsx';

export const PublicLayout = () => {
  const { data, loading } = usePortfolio();
  const [showPreloader, setShowPreloader] = useState(true);

  const settings = data?.settings;
  const profile = data?.profile;

  const preloaderEnabled = settings?.themeConfig?.enablePreloader !== false;

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => setShowPreloader(false), 320);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [loading]);

  const title = settings?.siteTitle || profile?.name || 'Portfolio';
  const description = settings?.metaDescription || profile?.introduction || '';
  const keywords = (settings?.metaKeywords || []).join(', ');
  const ogImage = settings?.ogImage?.url || profile?.profilePhoto?.url || '';
  const favicon = settings?.favicon?.url || '';

  return (
    <div className="min-h-screen flex flex-col bg-[#FFD23F] text-[#14213D]">
      <Helmet>
        <title>{title}</title>
        {description && <meta name="description" content={description} />}
        {keywords && <meta name="keywords" content={keywords} />}
        <meta property="og:title" content={title} />
        {description && <meta property="og:description" content={description} />}
        <meta property="og:type" content="website" />
        {ogImage && <meta property="og:image" content={ogImage} />}
        {favicon && <link rel="icon" href={favicon} />}
      </Helmet>

      <ScrollProgressBar />
      {preloaderEnabled && (
        <Preloader
          visible={showPreloader}
          monogram={profile?.monogram || (profile?.name ? profile.name.slice(0, 2).toUpperCase() : '')}
        />
      )}

      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

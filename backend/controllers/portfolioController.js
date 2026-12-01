import Profile from '../models/Profile.js';
import Hero from '../models/Hero.js';
import About from '../models/About.js';
import Skill from '../models/Skill.js';
import Project from '../models/Project.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import Certification from '../models/Certification.js';
import Service from '../models/Service.js';
import SocialLink from '../models/SocialLink.js';
import ContactMessage from '../models/ContactMessage.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import Media from '../models/Media.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { env } from '../config/env.js';

export const getPublicPortfolioBootstrap = asyncHandler(async (_req, res) => {
  const [
    settings,
    profile,
    hero,
    about,
    skills,
    projects,
    experiences,
    education,
    certifications,
    services,
    socialLinks,
  ] = await Promise.all([
    WebsiteSettings.findOne({ singletonKey: 'primary' }).lean(),
    Profile.findOne({ singletonKey: 'primary' }).lean(),
    Hero.findOne({ singletonKey: 'primary' }).lean(),
    About.findOne({ singletonKey: 'primary' }).lean(),
    Skill.find({ isVisible: true }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
    Project.find({ isPublished: true })
      .sort({ isFeatured: -1, displayOrder: 1, createdAt: -1 })
      .lean(),
    Experience.find({ isPublished: true }).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    Education.find({ isPublished: true }).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    Certification.find({ isPublished: true }).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    Service.find({ isPublished: true }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
    SocialLink.find({ isVisible: true }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
  ]);

  res.json({
    success: true,
    data: {
      settings: settings || null,
      profile: profile || null,
      hero: hero || null,
      about: about || null,
      skills,
      projects,
      experiences,
      education,
      certifications,
      services,
      socialLinks,
    },
  });
});

export const getAdminDashboardOverview = asyncHandler(async (_req, res) => {
  const [
    totalProjects,
    publishedProjects,
    featuredProjectsCount,
    featuredProjects,
    totalSkills,
    totalMessages,
    unreadMessages,
    totalMedia,
    totalServices,
    totalExperiences,
    totalEducation,
    totalCertifications,
    recentMessages,
  ] = await Promise.all([
    Project.countDocuments(),
    Project.countDocuments({ isPublished: true }),
    Project.countDocuments({ isFeatured: true }),
    Project.find({ isFeatured: true }).sort({ displayOrder: 1 }).limit(5).lean(),
    Skill.countDocuments(),
    ContactMessage.countDocuments(),
    ContactMessage.countDocuments({ status: 'unread' }),
    Media.countDocuments(),
    Service.countDocuments(),
    Experience.countDocuments(),
    Education.countDocuments(),
    Certification.countDocuments(),
    ContactMessage.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        totalProjects,
        publishedProjects,
        featuredProjectsCount,
        totalSkills,
        totalMessages,
        unreadMessages,
        totalMedia,
        totalServices,
        totalExperiences,
        totalEducation,
        totalCertifications,
      },
      featuredProjects,
      recentMessages,
    },
  });
});

export const getDynamicSitemap = asyncHandler(async (_req, res) => {
  const baseUrl = (env.frontendUrls[0] || 'http://localhost:5173').replace(/\/$/, '');
  const projects = await Project.find({ isPublished: true }).select('slug updatedAt').lean();

  const staticUrls = ['', '/projects'];
  const xmlItems = [
    ...staticUrls.map(
      (path) => `  <url>
    <loc>${baseUrl}${path}</loc>
    <changefreq>weekly</changefreq>
    <priority>${path === '' ? '1.0' : '0.8'}</priority>
  </url>`
    ),
    ...projects.map(
      (p) => `  <url>
    <loc>${baseUrl}/projects/${p.slug}</loc>
    <lastmod>${new Date(p.updatedAt).toISOString()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlItems.join('\n')}
</urlset>`;

  res.header('Content-Type', 'application/xml');
  res.send(xml);
});

export const getRobotsTxt = (_req, res) => {
  const baseUrl = (env.frontendUrls[0] || 'http://localhost:5173').replace(/\/$/, '');
  res.header('Content-Type', 'text/plain');
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`);
};

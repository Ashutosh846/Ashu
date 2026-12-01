import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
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

dotenv.config();

/**
 * Optional initial database seed script.
 * Populates editable starter portfolio content in MongoDB so the public site
 * renders dynamic records right away. Edit or replace everything anytime via /admin.
 */
const seedDatabase = async () => {
  try {
    await connectDB();

    await WebsiteSettings.findOneAndUpdate(
      { singletonKey: 'primary' },
      {
        singletonKey: 'primary',
        siteTitle: 'Ashutosh Lonkar — Full-Stack Developer',
        siteTagline: 'Code, Creativity & Digital Craftsmanship',
        metaDescription:
          'Personal portfolio of Ashutosh Lonkar, Full-Stack MERN Developer building bold, scalable web applications.',
        metaKeywords: ['Full-Stack Developer', 'MERN Stack', 'React', 'Node.js', 'Portfolio'],
        navigationItems: [
          { label: 'Home', target: '#home', isExternal: false, isVisible: true, order: 1 },
          { label: 'About', target: '#about', isExternal: false, isVisible: true, order: 2 },
          { label: 'Skills', target: '#skills', isExternal: false, isVisible: true, order: 3 },
          { label: 'Projects', target: '#projects', isExternal: false, isVisible: true, order: 4 },
          { label: 'Experience', target: '#experience', isExternal: false, isVisible: true, order: 5 },
          { label: 'Services', target: '#services', isExternal: false, isVisible: true, order: 6 },
          { label: 'Contact', target: '#contact', isExternal: false, isVisible: true, order: 7 },
        ],
        navCtaLabel: "Let's Talk",
        navCtaTarget: '#contact',
        resumeButtonLabel: 'Resume',
        footerIntro:
          'Crafting bold, high-contrast digital products and full-stack web experiences with modern engineering.',
        footerCopyrightName: 'Ashutosh Lonkar',
        sectionCopy: {
          skillsTitle: 'TECHNICAL ARSENAL',
          skillsSubtitle: 'Tools, frameworks, and runtimes powering every product I build.',
          projectsTitle: 'SELECTED WORK',
          projectsSubtitle: 'Production-grade web platforms, internal tools, and interactive builds.',
          experienceTitle: 'JOURNEY & CREDENTIALS',
          experienceSubtitle: 'Academic foundations, hands-on engineering, and verified milestones.',
          servicesTitle: 'WHAT I BUILD',
          servicesSubtitle: 'End-to-end engineering services tailored for ambitious teams and products.',
          contactTitle: 'START A CONVERSATION',
          contactSubtitle: 'Have a product idea, collaboration, or engineering role in mind? Drop a note.',
        },
        themeConfig: {
          enablePreloader: true,
          enableParallax: true,
        },
      },
      { upsert: true, new: true }
    );

    await Profile.findOneAndUpdate(
      { singletonKey: 'primary' },
      {
        singletonKey: 'primary',
        name: 'Ashutosh Lonkar',
        monogram: 'AL',
        title: 'Full-Stack Developer',
        introduction: 'Building digital experiences through code, creativity and technology.',
        aboutDescription:
          'Full-stack software engineer focused on crafting expressive user interfaces and resilient MERN-stack architectures.',
        email: 'hello@ashutoshlonkar.dev',
        phone: '',
        location: 'Pune, India',
        availabilityStatus: 'available',
        availabilityText: 'Open for Full-Stack Roles & Select Projects',
        yearsOfExperience: 2,
      },
      { upsert: true, new: true }
    );

    await Hero.findOneAndUpdate(
      { singletonKey: 'primary' },
      {
        singletonKey: 'primary',
        badgeText: "HELLO, I'M",
        heading: 'ASHUTOSH LONKAR',
        subtitle: 'FULL-STACK DEVELOPER',
        description:
          'Building digital experiences through code, creativity and technology — engineered with the MERN stack and expressive motion.',
        primaryCtaLabel: 'Explore My Work',
        primaryCtaDestination: '#projects',
        secondaryCtaLabel: 'Download Resume',
        secondaryCtaDestination: '',
        floatingBadges: [
          { label: 'MERN Stack', icon: 'Layers', colorVariant: 'white' },
          { label: 'React & Motion', icon: 'Sparkles', colorVariant: 'yellow' },
          { label: 'Cloud APIs', icon: 'Server', colorVariant: 'navy' },
        ],
        decorativeSettings: {
          showGrid: true,
          showShapes: true,
          accentShapeStyle: 'geometric',
        },
      },
      { upsert: true, new: true }
    );

    await About.findOneAndUpdate(
      { singletonKey: 'primary' },
      {
        singletonKey: 'primary',
        sectionLabel: 'ABOUT ME',
        headline: 'ENGINEERING WITH PLAYFUL PRECISION',
        biography:
          'I design and engineer complete web applications from database schema to interactive motion UI. My focus sits at the intersection of clean backend architecture, responsive React interfaces, and memorable visual craft.\n\nThrough academic projects and real-world client platforms, I have built multi-role management systems, B2B commerce workflows, and dynamic content engines.',
        educationSummary: 'Bachelor of Engineering in Computer Science & Engineering',
        careerGoals:
          'Partnering with product-driven teams to ship scalable full-stack web platforms, developer tooling, and high-craft digital experiences.',
        interests: ['Design Systems', 'Creative Coding', 'API Architecture', 'UI Motion', 'Open Source'],
        highlights: [
          { label: 'Core Stack', value: 'MongoDB · Express · React · Node' },
          { label: 'Focus', value: 'Full-Stack Web Apps & CMS' },
        ],
        yearsOfExperience: 2,
        resumeCtaLabel: 'Download Resume',
      },
      { upsert: true, new: true }
    );

    if ((await Skill.countDocuments()) === 0) {
      await Skill.insertMany([
        { name: 'React.js', icon: 'Atom', category: 'Frontend Development', displayOrder: 1, isVisible: true },
        { name: 'Tailwind CSS', icon: 'Palette', category: 'Frontend Development', displayOrder: 2, isVisible: true },
        { name: 'Framer Motion', icon: 'Sparkles', category: 'Frontend Development', displayOrder: 3, isVisible: true },
        { name: 'GSAP', icon: 'Zap', category: 'Frontend Development', displayOrder: 4, isVisible: true },
        { name: 'Node.js', icon: 'Server', category: 'Backend Development', displayOrder: 5, isVisible: true },
        { name: 'Express.js', icon: 'Workflow', category: 'Backend Development', displayOrder: 6, isVisible: true },
        { name: 'REST APIs & JWT', icon: 'ShieldCheck', category: 'Backend Development', displayOrder: 7, isVisible: true },
        { name: 'JavaScript (ES6+)', icon: 'Code2', category: 'Programming Languages', displayOrder: 8, isVisible: true },
        { name: 'TypeScript', icon: 'FileCode2', category: 'Programming Languages', displayOrder: 9, isVisible: true },
        { name: 'Python', icon: 'Terminal', category: 'Programming Languages', displayOrder: 10, isVisible: true },
        { name: 'MongoDB Atlas', icon: 'Database', category: 'Databases', displayOrder: 11, isVisible: true },
        { name: 'PostgreSQL', icon: 'HardDrive', category: 'Databases', displayOrder: 12, isVisible: true },
        { name: 'Cloudinary', icon: 'Cloud', category: 'Cloud & DevOps', displayOrder: 13, isVisible: true },
        { name: 'Docker', icon: 'Box', category: 'Cloud & DevOps', displayOrder: 14, isVisible: true },
        { name: 'Git & GitHub', icon: 'GitBranch', category: 'Tools & Technologies', displayOrder: 15, isVisible: true },
        { name: 'Vite', icon: 'Rocket', category: 'Tools & Technologies', displayOrder: 16, isVisible: true },
      ]);
    }

    if ((await Project.countDocuments()) === 0) {
      await Project.insertMany([
        {
          title: 'CampusConnect',
          slug: 'campusconnect',
          shortDescription:
            'Training & Placement Management System unifying students, placement officers, and campus recruiters.',
          detailedDescription:
            'CampusConnect is a full-stack Training & Placement Management System built to streamline campus recruitment workflows.\n\nKey capabilities include role-based dashboards for students, T&P coordinators, and recruiters; eligibility filtering; drive scheduling; resume verification; and real-time application status tracking.',
          techStack: ['React', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'Tailwind CSS'],
          category: 'Full-Stack Platform',
          projectDate: '2025',
          isFeatured: true,
          displayOrder: 1,
          isPublished: true,
        },
        {
          title: 'Mankarks Traders',
          slug: 'mankarks-traders',
          shortDescription:
            'B2B E-commerce Platform with tiered wholesale pricing, bulk order management, and inventory tracking.',
          detailedDescription:
            'Mankarks Traders is a custom B2B e-commerce web application engineered for wholesale trade operations.\n\nIt supports dynamic product catalogs, bulk quantity pricing tiers, GST-ready invoice summaries, dealer account approvals, and an integrated admin management console.',
          techStack: ['MongoDB', 'Express.js', 'React', 'Node.js', 'Cloudinary', 'REST API'],
          category: 'E-Commerce',
          projectDate: '2025',
          isFeatured: true,
          displayOrder: 2,
          isPublished: true,
        },
      ]);
    }

    if ((await Service.countDocuments()) === 0) {
      await Service.insertMany([
        {
          title: 'Frontend Development',
          description:
            'Interactive, accessible React interfaces powered by responsive design systems and purposeful motion.',
          icon: 'Layout',
          features: ['React & Vite SPAs', 'Framer Motion & GSAP', 'Design System Tokens'],
          displayOrder: 1,
          isPublished: true,
        },
        {
          title: 'Full-Stack Development',
          description:
            'Complete MERN applications combining expressive frontends with secure, modular backend APIs.',
          icon: 'Layers',
          features: ['End-to-End MERN Stack', 'JWT & RBAC Auth', 'CMS Dashboards'],
          displayOrder: 2,
          isPublished: true,
        },
        {
          title: 'Web Application Development',
          description:
            'Custom business platforms, dashboards, and B2B portals engineered for performance and scale.',
          icon: 'Globe',
          features: ['Workflow Automation', 'Media Pipelines', 'SEO & Performance'],
          displayOrder: 3,
          isPublished: true,
        },
        {
          title: 'Database Integration',
          description:
            'Structured MongoDB schemas, indexing strategies, and clean RESTful data modeling.',
          icon: 'Database',
          features: ['Mongoose Modeling', 'Query Optimization', 'Cloudinary Asset Sync'],
          displayOrder: 4,
          isPublished: true,
        },
      ]);
    }

    if ((await SocialLink.countDocuments()) === 0) {
      await SocialLink.insertMany([
        { platform: 'GitHub', label: 'GitHub', url: 'https://github.com/', icon: 'Github', displayOrder: 1, isVisible: true },
        { platform: 'LinkedIn', label: 'LinkedIn', url: 'https://linkedin.com/', icon: 'Linkedin', displayOrder: 2, isVisible: true },
        { platform: 'X', label: 'X / Twitter', url: 'https://x.com/', icon: 'Twitter', displayOrder: 3, isVisible: true },
      ]);
    }

    if ((await Education.countDocuments()) === 0) {
      await Education.insertMany([
        {
          institution: 'University Engineering College',
          degree: 'Bachelor of Engineering (B.E.)',
          fieldOfStudy: 'Computer Science & Engineering',
          location: 'India',
          description:
            'Focused on software engineering, database management systems, web technologies, and distributed computing.',
          startDate: '2021',
          endDate: '2025',
          isCurrent: false,
          displayOrder: 1,
          isPublished: true,
        },
      ]);
    }

    if ((await Experience.countDocuments()) === 0) {
      await Experience.insertMany([
        {
          type: 'Work Experience',
          organization: 'Independent Full-Stack Engineering',
          position: 'MERN Stack Developer',
          location: 'Remote',
          description:
            'Designed and delivered full-stack web applications including placement portals, B2B commerce platforms, and custom CMS backends.',
          highlights: [
            'Architected REST APIs with Express, Mongoose, and JWT authentication',
            'Built interactive React UIs with Framer Motion and Cloudinary media pipelines',
          ],
          startDate: '2024',
          endDate: 'Present',
          isCurrent: true,
          displayOrder: 1,
          isPublished: true,
        },
      ]);
    }

    console.log('Seed completed. All starter data is now stored in MongoDB and editable via /admin.');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();

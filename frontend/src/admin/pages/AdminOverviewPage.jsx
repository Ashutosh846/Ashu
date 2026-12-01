import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Code2, Mail, Star, Image, ArrowUpRight } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';

export const AdminOverviewPage = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getOverview()
      .then((res) => setOverview(res))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="pg-skeleton h-12 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="pg-skeleton h-32 rounded-[14.4px]" />
          ))}
        </div>
      </div>
    );
  }

  const stats = overview?.stats || {};
  const statCards = [
    {
      label: 'Total Projects',
      value: stats.totalProjects ?? 0,
      sub: `${stats.publishedProjects ?? 0} published`,
      icon: FolderKanban,
      to: '/admin/projects',
      accent: 'bg-[#FFD23F]',
    },
    {
      label: 'Featured Projects',
      value: stats.featuredProjectsCount ?? 0,
      sub: 'Highlighted on home',
      icon: Star,
      to: '/admin/projects',
      accent: 'bg-[#FFFFFF]',
    },
    {
      label: 'Total Skills',
      value: stats.totalSkills ?? 0,
      sub: 'Across all categories',
      icon: Code2,
      to: '/admin/skills',
      accent: 'bg-[#FFFFFF]',
    },
    {
      label: 'Contact Messages',
      value: stats.totalMessages ?? 0,
      sub: `${stats.unreadMessages ?? 0} unread`,
      icon: Mail,
      to: '/admin/messages',
      accent: stats.unreadMessages > 0 ? 'bg-[#FFD23F]' : 'bg-[#FFFFFF]',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="pg-display-small text-[#14213D]">DASHBOARD OVERVIEW</h1>
        <p className="text-sm text-[#4A5370] mt-1">
          Live portfolio metrics pulled directly from MongoDB.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className={`${card.accent} border-[2.5px] border-[#14213D] rounded-[14.4px] shadow-[4px_4px_0_#14213D] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform p-5 flex flex-col justify-between gap-4`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#4A5370]">
                  {card.label}
                </span>
                <Icon className="w-5 h-5 text-[#14213D]" />
              </div>
              <div>
                <p className="font-display text-4xl text-[#14213D]">{card.value}</p>
                <p className="text-xs font-bold text-[#4A5370] mt-1">{card.sub}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Featured Projects */}
        <div className="pg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="pg-card-heading text-[#14213D]">Featured Projects</h2>
            <Link to="/admin/projects" className="text-xs font-extrabold underline flex items-center gap-1">
              Manage <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {(overview?.featuredProjects || []).length === 0 ? (
            <p className="text-sm text-[#4A5370]">No featured projects yet.</p>
          ) : (
            <div className="space-y-3">
              {overview.featuredProjects.map((p) => (
                <div
                  key={p._id}
                  className="p-3.5 rounded-[11.2px] border-2 border-[#14213D] bg-[#FFD23F]/20 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-extrabold text-sm text-[#14213D] truncate">{p.title}</p>
                    <p className="text-xs text-[#4A5370]">{p.category}</p>
                  </div>
                  <span className="pg-badge bg-[#FFFFFF] text-xs">
                    {p.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Messages */}
        <div className="pg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="pg-card-heading text-[#14213D]">Recent Contact Messages</h2>
            <Link to="/admin/messages" className="text-xs font-extrabold underline flex items-center gap-1">
              Inbox <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {(overview?.recentMessages || []).length === 0 ? (
            <p className="text-sm text-[#4A5370]">No messages received yet.</p>
          ) : (
            <div className="space-y-3">
              {overview.recentMessages.map((msg) => (
                <div
                  key={msg._id}
                  className="p-3.5 rounded-[11.2px] border-2 border-[#14213D] bg-[#FFFFFF] flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-extrabold text-sm text-[#14213D] truncate">{msg.subject}</p>
                    <p className="text-xs text-[#4A5370] truncate">
                      {msg.name} ({msg.email})
                    </p>
                  </div>
                  <span
                    className={`pg-badge text-[11px] uppercase shrink-0 ${
                      msg.status === 'unread' ? 'bg-[#FFD23F] text-[#14213D]' : 'bg-[#FFFFFF]'
                    }`}
                  >
                    {msg.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Content Modules */}
      <div className="pg-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-[11.2px] bg-[#FFD23F] border-2 border-[#14213D] flex items-center justify-center">
            <Image className="w-5 h-5" />
          </div>
          <div>
            <p className="font-extrabold text-sm text-[#14213D]">
              Media Library: {stats.totalMedia ?? 0} uploaded asset(s)
            </p>
            <p className="text-xs text-[#4A5370]">
              Services: {stats.totalServices ?? 0} · Experience: {stats.totalExperiences ?? 0} · Education:{' '}
              {stats.totalEducation ?? 0} · Certifications: {stats.totalCertifications ?? 0}
            </p>
          </div>
        </div>
        <Link to="/admin/media" className="pg-btn pg-btn-primary text-xs">
          Open Media Library
        </Link>
      </div>
    </div>
  );
};

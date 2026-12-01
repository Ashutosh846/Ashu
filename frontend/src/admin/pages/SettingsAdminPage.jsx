import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Save, Plus, Trash2, Loader2 } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import { MediaPickerField } from '../components/MediaPickerField.jsx';

const EMPTY_SETTINGS = {
  siteTitle: '',
  siteTagline: '',
  metaDescription: '',
  metaKeywords: [],
  ogImage: { url: '', publicId: '', resourceType: 'image', alt: '', originalName: '', mediaId: null },
  favicon: { url: '', publicId: '', resourceType: 'image', alt: '', originalName: '', mediaId: null },
  navigationItems: [],
  navCtaLabel: "Let's Talk",
  navCtaTarget: '#contact',
  resumeButtonLabel: 'Resume',
  footerIntro: '',
  footerCopyrightName: '',
  sectionCopy: {
    skillsTitle: '',
    skillsSubtitle: '',
    projectsTitle: '',
    projectsSubtitle: '',
    experienceTitle: '',
    experienceSubtitle: '',
    servicesTitle: '',
    servicesSubtitle: '',
    contactTitle: '',
    contactSubtitle: '',
  },
  themeConfig: {
    enablePreloader: true,
    enableParallax: true,
  },
};

export const SettingsAdminPage = () => {
  const { refresh } = usePortfolio();
  const [form, setForm] = useState(EMPTY_SETTINGS);
  const [keywordsInput, setKeywordsInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((doc) => {
        if (doc) {
          setForm({
            ...EMPTY_SETTINGS,
            ...doc,
            ogImage: doc.ogImage || EMPTY_SETTINGS.ogImage,
            favicon: doc.favicon || EMPTY_SETTINGS.favicon,
            sectionCopy: { ...EMPTY_SETTINGS.sectionCopy, ...(doc.sectionCopy || {}) },
            themeConfig: { ...EMPTY_SETTINGS.themeConfig, ...(doc.themeConfig || {}) },
          });
          setKeywordsInput((doc.metaKeywords || []).join(', '));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const addNavItem = () => {
    setForm((f) => ({
      ...f,
      navigationItems: [
        ...f.navigationItems,
        { label: '', target: '#', isExternal: false, isVisible: true, order: f.navigationItems.length + 1 },
      ],
    }));
  };

  const updateNavItem = (idx, patch) => {
    setForm((f) => ({
      ...f,
      navigationItems: f.navigationItems.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  };

  const removeNavItem = (idx) => {
    setForm((f) => ({
      ...f,
      navigationItems: f.navigationItems.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        metaKeywords: keywordsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      delete payload._id;
      delete payload.__v;
      delete payload.singletonKey;
      delete payload.createdAt;
      delete payload.updatedAt;

      await adminApi.saveSettings(payload);
      await refresh();
      toast.success('Website settings saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="pg-skeleton h-96 rounded-[14.4px]" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="pg-display-small text-[#14213D]">WEBSITE SETTINGS & SEO</h1>
        <p className="text-sm text-[#4A5370]">
          Manage SEO metadata, navigation bar links, section headings, footer content, and motion preferences.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="pg-card p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-extrabold mb-1">Website Title *</label>
            <input
              type="text"
              required
              className="pg-input"
              value={form.siteTitle}
              onChange={(e) => setForm((f) => ({ ...f, siteTitle: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold mb-1">Tagline</label>
            <input
              type="text"
              className="pg-input"
              value={form.siteTagline}
              onChange={(e) => setForm((f) => ({ ...f, siteTagline: e.target.value }))}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-extrabold mb-1">Meta Description</label>
          <textarea
            rows={2}
            className="pg-input"
            value={form.metaDescription}
            onChange={(e) => setForm((f) => ({ ...f, metaDescription: e.target.value }))}
          />
        </div>

        <div>
          <label className="block text-sm font-extrabold mb-1">SEO Keywords (comma-separated)</label>
          <input
            type="text"
            className="pg-input"
            value={keywordsInput}
            onChange={(e) => setKeywordsInput(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MediaPickerField
            label="Open Graph (OG) Share Image"
            value={form.ogImage}
            onChange={(val) => setForm((f) => ({ ...f, ogImage: val }))}
            folder="portfolio/seo"
          />
          <MediaPickerField
            label="Favicon"
            value={form.favicon}
            onChange={(val) => setForm((f) => ({ ...f, favicon: val }))}
            folder="portfolio/seo"
          />
        </div>

        {/* Navigation Links */}
        <div className="space-y-3 pt-4 border-t-2 border-[#14213D]/15">
          <div className="flex items-center justify-between">
            <h2 className="pg-card-heading text-base">Navigation Bar Links</h2>
            <button type="button" onClick={addNavItem} className="pg-btn pg-btn-accent text-xs px-3 py-1.5">
              <Plus className="w-4 h-4" />
              <span>Add Nav Link</span>
            </button>
          </div>
          {form.navigationItems.map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-3 rounded-[11.2px] border-2 border-[#14213D]">
              <input
                type="text"
                placeholder="Label"
                className="pg-input sm:col-span-3"
                value={item.label}
                onChange={(e) => updateNavItem(idx, { label: e.target.value })}
              />
              <input
                type="text"
                placeholder="#section or /route"
                className="pg-input sm:col-span-4"
                value={item.target}
                onChange={(e) => updateNavItem(idx, { target: e.target.value })}
              />
              <input
                type="number"
                placeholder="Order"
                className="pg-input sm:col-span-2"
                value={item.order}
                onChange={(e) => updateNavItem(idx, { order: Number(e.target.value) })}
              />
              <label className="sm:col-span-2 flex items-center gap-1.5 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={item.isVisible}
                  onChange={(e) => updateNavItem(idx, { isVisible: e.target.checked })}
                />
                Visible
              </label>
              <button
                type="button"
                onClick={() => removeNavItem(idx)}
                className="sm:col-span-1 p-2 rounded-[8px] border-2 border-[#14213D] bg-[#FEE2E2] text-[#B91C1C] flex justify-center"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-sm font-extrabold mb-1">Nav CTA Label</label>
            <input
              type="text"
              className="pg-input"
              value={form.navCtaLabel}
              onChange={(e) => setForm((f) => ({ ...f, navCtaLabel: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold mb-1">Nav CTA Target</label>
            <input
              type="text"
              className="pg-input"
              value={form.navCtaTarget}
              onChange={(e) => setForm((f) => ({ ...f, navCtaTarget: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold mb-1">Resume Button Label</label>
            <input
              type="text"
              className="pg-input"
              value={form.resumeButtonLabel}
              onChange={(e) => setForm((f) => ({ ...f, resumeButtonLabel: e.target.value }))}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t-2 border-[#14213D]/15">
          <div>
            <label className="block text-sm font-extrabold mb-1">Footer Introduction</label>
            <textarea
              rows={2}
              className="pg-input"
              value={form.footerIntro}
              onChange={(e) => setForm((f) => ({ ...f, footerIntro: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold mb-1">Footer Copyright Name</label>
            <input
              type="text"
              className="pg-input"
              value={form.footerCopyrightName}
              onChange={(e) => setForm((f) => ({ ...f, footerCopyrightName: e.target.value }))}
            />
          </div>
        </div>

        {/* Theme & Motion */}
        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2 font-bold text-sm cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-[#14213D]"
              checked={form.themeConfig.enablePreloader}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  themeConfig: { ...f.themeConfig, enablePreloader: e.target.checked },
                }))
              }
            />
            <span>Enable Entrance Preloader</span>
          </label>
          <label className="inline-flex items-center gap-2 font-bold text-sm cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-[#14213D]"
              checked={form.themeConfig.enableParallax}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  themeConfig: { ...f.themeConfig, enableParallax: e.target.checked },
                }))
              }
            />
            <span>Enable Desktop Hero Parallax</span>
          </label>
        </div>

        <button type="submit" disabled={saving} className="pg-btn pg-btn-primary">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </form>
    </div>
  );
};

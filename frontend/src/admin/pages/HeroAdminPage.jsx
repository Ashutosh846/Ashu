import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Save, Plus, Trash2, Loader2 } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import { MediaPickerField } from '../components/MediaPickerField.jsx';
import { AVAILABLE_ICON_NAMES } from '../../utils/iconMap.jsx';

const EMPTY_HERO = {
  badgeText: '',
  heading: '',
  subtitle: '',
  description: '',
  profileImage: { url: '', publicId: '', resourceType: 'image', alt: '', originalName: '', mediaId: null },
  primaryCtaLabel: '',
  primaryCtaDestination: '#projects',
  secondaryCtaLabel: '',
  secondaryCtaDestination: '',
  floatingBadges: [],
  decorativeSettings: {
    showGrid: true,
    showShapes: true,
    accentShapeStyle: 'geometric',
  },
};

export const HeroAdminPage = () => {
  const { refresh } = usePortfolio();
  const [form, setForm] = useState(EMPTY_HERO);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .getHero()
      .then((doc) => {
        if (doc) {
          setForm({
            ...EMPTY_HERO,
            ...doc,
            profileImage: doc.profileImage || EMPTY_HERO.profileImage,
            decorativeSettings: doc.decorativeSettings || EMPTY_HERO.decorativeSettings,
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const addBadge = () => {
    setForm((f) => ({
      ...f,
      floatingBadges: [...f.floatingBadges, { label: '', icon: 'Sparkles', colorVariant: 'white' }],
    }));
  };

  const updateBadge = (index, patch) => {
    setForm((f) => ({
      ...f,
      floatingBadges: f.floatingBadges.map((b, i) => (i === index ? { ...b, ...patch } : b)),
    }));
  };

  const removeBadge = (index) => {
    setForm((f) => ({
      ...f,
      floatingBadges: f.floatingBadges.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      delete payload._id;
      delete payload.__v;
      delete payload.singletonKey;
      delete payload.createdAt;
      delete payload.updatedAt;

      await adminApi.saveHero(payload);
      await refresh();
      toast.success('Hero section saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save hero section');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="pg-skeleton h-96 rounded-[14.4px]" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="pg-display-small text-[#14213D]">HERO MANAGEMENT</h1>
        <p className="text-sm text-[#4A5370]">
          Configure the hero headline, subtitle, CTAs, hero visual, floating badges, and decorative grid.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="pg-card p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-extrabold mb-1">Intro Badge Text</label>
            <input
              type="text"
              className="pg-input"
              placeholder="HELLO, I'M"
              value={form.badgeText}
              onChange={(e) => setForm((f) => ({ ...f, badgeText: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-extrabold mb-1">Hero Heading (Anton Display) *</label>
            <input
              type="text"
              required
              className="pg-input"
              value={form.heading}
              onChange={(e) => setForm((f) => ({ ...f, heading: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-extrabold mb-1">Subtitle / Role *</label>
            <input
              type="text"
              required
              className="pg-input"
              value={form.subtitle}
              onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-extrabold mb-1">Accent Shape Style</label>
            <select
              className="pg-input"
              value={form.decorativeSettings.accentShapeStyle}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  decorativeSettings: { ...f.decorativeSettings, accentShapeStyle: e.target.value },
                }))
              }
            >
              <option value="geometric">Geometric</option>
              <option value="blocks">Blocks</option>
              <option value="minimal">Minimal</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-extrabold mb-1">Hero Description *</label>
          <textarea
            rows={3}
            required
            className="pg-input"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-extrabold mb-1">Primary CTA Label</label>
            <input
              type="text"
              className="pg-input"
              value={form.primaryCtaLabel}
              onChange={(e) => setForm((f) => ({ ...f, primaryCtaLabel: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold mb-1">Primary CTA Destination</label>
            <input
              type="text"
              className="pg-input"
              placeholder="#projects"
              value={form.primaryCtaDestination}
              onChange={(e) => setForm((f) => ({ ...f, primaryCtaDestination: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold mb-1">Secondary CTA Label</label>
            <input
              type="text"
              className="pg-input"
              value={form.secondaryCtaLabel}
              onChange={(e) => setForm((f) => ({ ...f, secondaryCtaLabel: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold mb-1">
              Secondary CTA URL (leave blank to use Profile Resume)
            </label>
            <input
              type="text"
              className="pg-input"
              value={form.secondaryCtaDestination}
              onChange={(e) => setForm((f) => ({ ...f, secondaryCtaDestination: e.target.value }))}
            />
          </div>
        </div>

        <MediaPickerField
          label="Hero Portrait / Visual (falls back to Profile Photo if empty)"
          value={form.profileImage}
          onChange={(val) => setForm((f) => ({ ...f, profileImage: val }))}
          folder="portfolio/hero"
        />

        {/* Decorative toggles */}
        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2 font-bold text-sm cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-[#14213D]"
              checked={form.decorativeSettings.showGrid}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  decorativeSettings: { ...f.decorativeSettings, showGrid: e.target.checked },
                }))
              }
            />
            <span>Show Background Grid</span>
          </label>
          <label className="inline-flex items-center gap-2 font-bold text-sm cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-[#14213D]"
              checked={form.decorativeSettings.showShapes}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  decorativeSettings: { ...f.decorativeSettings, showShapes: e.target.checked },
                }))
              }
            />
            <span>Show Floating Geometric Shapes</span>
          </label>
        </div>

        {/* Floating Badges */}
        <div className="space-y-3 pt-4 border-t-2 border-[#14213D]/15">
          <div className="flex items-center justify-between">
            <h2 className="pg-card-heading text-base">Floating Tech Badges (up to 3 shown)</h2>
            <button type="button" onClick={addBadge} className="pg-btn pg-btn-accent text-xs px-3 py-1.5">
              <Plus className="w-4 h-4" />
              <span>Add Badge</span>
            </button>
          </div>

          {form.floatingBadges.map((badge, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center p-3 rounded-[11.2px] border-2 border-[#14213D]">
              <input
                type="text"
                placeholder="Label (e.g. MERN Stack)"
                className="pg-input sm:col-span-2"
                value={badge.label}
                onChange={(e) => updateBadge(idx, { label: e.target.value })}
              />
              <select
                className="pg-input"
                value={badge.icon}
                onChange={(e) => updateBadge(idx, { icon: e.target.value })}
              >
                {AVAILABLE_ICON_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-2">
                <select
                  className="pg-input"
                  value={badge.colorVariant}
                  onChange={(e) => updateBadge(idx, { colorVariant: e.target.value })}
                >
                  <option value="white">White</option>
                  <option value="yellow">Yellow</option>
                  <option value="navy">Navy</option>
                </select>
                <button
                  type="button"
                  onClick={() => removeBadge(idx)}
                  className="p-2.5 rounded-[8px] border-2 border-[#14213D] bg-[#FEE2E2] text-[#B91C1C]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button type="submit" disabled={saving} className="pg-btn pg-btn-primary">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Hero Section'}</span>
        </button>
      </form>
    </div>
  );
};

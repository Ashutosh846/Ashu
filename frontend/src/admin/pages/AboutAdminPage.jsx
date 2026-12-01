import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Save, Plus, Trash2, Loader2 } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import { MediaPickerField } from '../components/MediaPickerField.jsx';

const EMPTY_ABOUT = {
  sectionLabel: 'ABOUT ME',
  headline: '',
  biography: '',
  educationSummary: '',
  careerGoals: '',
  interests: [],
  highlights: [],
  yearsOfExperience: '',
  profileImage: { url: '', publicId: '', resourceType: 'image', alt: '', originalName: '', mediaId: null },
  resumeCtaLabel: 'Download Resume',
};

export const AboutAdminPage = () => {
  const { refresh } = usePortfolio();
  const [form, setForm] = useState(EMPTY_ABOUT);
  const [interestsInput, setInterestsInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .getAbout()
      .then((doc) => {
        if (doc) {
          setForm({
            ...EMPTY_ABOUT,
            ...doc,
            yearsOfExperience: doc.yearsOfExperience ?? '',
            profileImage: doc.profileImage || EMPTY_ABOUT.profileImage,
          });
          setInterestsInput((doc.interests || []).join(', '));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const addHighlight = () => {
    setForm((f) => ({ ...f, highlights: [...f.highlights, { label: '', value: '' }] }));
  };

  const updateHighlight = (index, patch) => {
    setForm((f) => ({
      ...f,
      highlights: f.highlights.map((h, i) => (i === index ? { ...h, ...patch } : h)),
    }));
  };

  const removeHighlight = (index) => {
    setForm((f) => ({ ...f, highlights: f.highlights.filter((_, i) => i !== index) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        interests: interestsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        yearsOfExperience:
          form.yearsOfExperience === '' || form.yearsOfExperience === null
            ? null
            : Number(form.yearsOfExperience),
      };
      delete payload._id;
      delete payload.__v;
      delete payload.singletonKey;
      delete payload.createdAt;
      delete payload.updatedAt;

      await adminApi.saveAbout(payload);
      await refresh();
      toast.success('About section saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save about section');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="pg-skeleton h-96 rounded-[14.4px]" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="pg-display-small text-[#14213D]">ABOUT MANAGEMENT</h1>
        <p className="text-sm text-[#4A5370]">
          Edit biography, education summary, career goals, interests, and highlight cards.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="pg-card p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-extrabold mb-1">Section Badge Label</label>
            <input
              type="text"
              className="pg-input"
              value={form.sectionLabel}
              onChange={(e) => setForm((f) => ({ ...f, sectionLabel: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold mb-1">Years of Experience</label>
            <input
              type="number"
              min={0}
              max={60}
              className="pg-input"
              value={form.yearsOfExperience}
              onChange={(e) => setForm((f) => ({ ...f, yearsOfExperience: e.target.value }))}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-extrabold mb-1">Section Headline *</label>
          <input
            type="text"
            required
            className="pg-input"
            value={form.headline}
            onChange={(e) => setForm((f) => ({ ...f, headline: e.target.value }))}
          />
        </div>

        <div>
          <label className="block text-sm font-extrabold mb-1">Biography *</label>
          <textarea
            rows={5}
            required
            className="pg-input"
            value={form.biography}
            onChange={(e) => setForm((f) => ({ ...f, biography: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-extrabold mb-1">Education Summary</label>
            <textarea
              rows={3}
              className="pg-input"
              value={form.educationSummary}
              onChange={(e) => setForm((f) => ({ ...f, educationSummary: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold mb-1">Career Goals</label>
            <textarea
              rows={3}
              className="pg-input"
              value={form.careerGoals}
              onChange={(e) => setForm((f) => ({ ...f, careerGoals: e.target.value }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-extrabold mb-1">Interests (comma-separated)</label>
            <input
              type="text"
              className="pg-input"
              placeholder="Design Systems, Creative Coding, APIs"
              value={interestsInput}
              onChange={(e) => setInterestsInput(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold mb-1">Resume CTA Label</label>
            <input
              type="text"
              className="pg-input"
              value={form.resumeCtaLabel}
              onChange={(e) => setForm((f) => ({ ...f, resumeCtaLabel: e.target.value }))}
            />
          </div>
        </div>

        <MediaPickerField
          label="About Section Photo"
          value={form.profileImage}
          onChange={(val) => setForm((f) => ({ ...f, profileImage: val }))}
          folder="portfolio/about"
        />

        {/* Highlights */}
        <div className="space-y-3 pt-4 border-t-2 border-[#14213D]/15">
          <div className="flex items-center justify-between">
            <h2 className="pg-card-heading text-base">Highlight Cards</h2>
            <button type="button" onClick={addHighlight} className="pg-btn pg-btn-accent text-xs px-3 py-1.5">
              <Plus className="w-4 h-4" />
              <span>Add Highlight</span>
            </button>
          </div>
          {form.highlights.map((item, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row gap-3 items-center">
              <input
                type="text"
                placeholder="Label (e.g. Core Stack)"
                className="pg-input"
                value={item.label}
                onChange={(e) => updateHighlight(idx, { label: e.target.value })}
              />
              <input
                type="text"
                placeholder="Value (e.g. MERN Stack)"
                className="pg-input"
                value={item.value}
                onChange={(e) => updateHighlight(idx, { value: e.target.value })}
              />
              <button
                type="button"
                onClick={() => removeHighlight(idx)}
                className="p-2.5 rounded-[8px] border-2 border-[#14213D] bg-[#FEE2E2] text-[#B91C1C]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <button type="submit" disabled={saving} className="pg-btn pg-btn-primary">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save About Section'}</span>
        </button>
      </form>
    </div>
  );
};

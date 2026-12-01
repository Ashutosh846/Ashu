import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Save, Loader2 } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import { MediaPickerField } from '../components/MediaPickerField.jsx';

const EMPTY_PROFILE = {
  name: '',
  monogram: '',
  title: '',
  introduction: '',
  aboutDescription: '',
  profilePhoto: { url: '', publicId: '', resourceType: 'image', alt: '', originalName: '', mediaId: null },
  resume: { url: '', publicId: '', resourceType: 'raw', alt: '', originalName: '', mediaId: null },
  email: '',
  phone: '',
  location: '',
  availabilityStatus: 'available',
  availabilityText: '',
  yearsOfExperience: '',
};

export const ProfileAdminPage = () => {
  const { refresh } = usePortfolio();
  const [form, setForm] = useState(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .getProfile()
      .then((doc) => {
        if (doc) {
          setForm({
            ...EMPTY_PROFILE,
            ...doc,
            yearsOfExperience: doc.yearsOfExperience ?? '',
            profilePhoto: doc.profilePhoto || EMPTY_PROFILE.profilePhoto,
            resume: doc.resume || EMPTY_PROFILE.resume,
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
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

      await adminApi.saveProfile(payload);
      await refresh();
      toast.success('Profile saved successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="pg-skeleton h-96 rounded-[14.4px]" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="pg-display-small text-[#14213D]">PROFILE MANAGEMENT</h1>
        <p className="text-sm text-[#4A5370]">
          Controls identity, contact details, availability badge, profile photo, and resume file.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="pg-card p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-extrabold mb-1">Full Name *</label>
            <input
              type="text"
              required
              className="pg-input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-extrabold mb-1">Logo Monogram (e.g. AL)</label>
            <input
              type="text"
              maxLength={10}
              className="pg-input"
              value={form.monogram}
              onChange={(e) => setForm((f) => ({ ...f, monogram: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-extrabold mb-1">Professional Title *</label>
            <input
              type="text"
              required
              className="pg-input"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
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

          <div>
            <label className="block text-sm font-extrabold mb-1">Email Address</label>
            <input
              type="email"
              className="pg-input"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-extrabold mb-1">Phone Number (optional)</label>
            <input
              type="text"
              className="pg-input"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-extrabold mb-1">Location</label>
            <input
              type="text"
              className="pg-input"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-extrabold mb-1">Availability Status</label>
            <select
              className="pg-input"
              value={form.availabilityStatus}
              onChange={(e) => setForm((f) => ({ ...f, availabilityStatus: e.target.value }))}
            >
              <option value="available">Available</option>
              <option value="open_to_offers">Open to Offers</option>
              <option value="busy">Busy</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-extrabold mb-1">Availability Badge Text</label>
          <input
            type="text"
            className="pg-input"
            placeholder="Open for Full-Stack Roles & Freelance"
            value={form.availabilityText}
            onChange={(e) => setForm((f) => ({ ...f, availabilityText: e.target.value }))}
          />
        </div>

        <div>
          <label className="block text-sm font-extrabold mb-1">Short Introduction</label>
          <textarea
            rows={2}
            className="pg-input"
            value={form.introduction}
            onChange={(e) => setForm((f) => ({ ...f, introduction: e.target.value }))}
          />
        </div>

        <div>
          <label className="block text-sm font-extrabold mb-1">Extended Bio Summary</label>
          <textarea
            rows={4}
            className="pg-input"
            value={form.aboutDescription}
            onChange={(e) => setForm((f) => ({ ...f, aboutDescription: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MediaPickerField
            label="Profile Photo"
            value={form.profilePhoto}
            onChange={(val) => setForm((f) => ({ ...f, profilePhoto: val }))}
            folder="portfolio/profile"
            accept="image/*"
          />

          <MediaPickerField
            label="Resume File (PDF / DOC)"
            value={form.resume}
            onChange={(val) => setForm((f) => ({ ...f, resume: val }))}
            folder="portfolio/resume"
            accept=".pdf,.doc,.docx,application/pdf"
            isDocument
          />
        </div>

        <button type="submit" disabled={saving} className="pg-btn pg-btn-primary">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Profile'}</span>
        </button>
      </form>
    </div>
  );
};

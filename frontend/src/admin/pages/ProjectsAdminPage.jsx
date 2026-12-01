import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Star, Upload, X, Loader2 } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { MediaPickerField } from '../components/MediaPickerField.jsx';

const EMPTY_PROJECT = {
  title: '',
  slug: '',
  shortDescription: '',
  detailedDescription: '',
  coverImage: { url: '', publicId: '', resourceType: 'image', alt: '', originalName: '', mediaId: null },
  galleryImages: [],
  techStack: [],
  githubUrl: '',
  liveUrl: '',
  isFeatured: false,
  category: 'Full-Stack Platform',
  projectDate: '',
  displayOrder: 0,
  isPublished: true,
};

export const ProjectsAdminPage = () => {
  const { refresh } = usePortfolio();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [techInput, setTechInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getProjects();
      setProjects(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PROJECT, displayOrder: projects.length + 1 });
    setTechInput('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      ...EMPTY_PROJECT,
      ...p,
      coverImage: p.coverImage || EMPTY_PROJECT.coverImage,
      galleryImages: p.galleryImages || [],
    });
    setTechInput((p.techStack || []).join(', '));
    setModalOpen(true);
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    formData.append('folder', 'portfolio/projects');

    setUploadingGallery(true);
    try {
      const res = await adminApi.uploadMultipleMedia(formData);
      const uploaded = (res.data || []).map((m) => ({
        url: m.url,
        publicId: m.publicId,
        caption: '',
        mediaId: m._id,
      }));
      setForm((f) => ({ ...f, galleryImages: [...f.galleryImages, ...uploaded] }));
      toast.success(`${uploaded.length} gallery image(s) uploaded`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gallery upload failed');
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  const removeGalleryImage = (index) => {
    setForm((f) => ({
      ...f,
      galleryImages: f.galleryImages.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        slug: form.slug || undefined,
        shortDescription: form.shortDescription,
        detailedDescription: form.detailedDescription,
        coverImage: form.coverImage,
        galleryImages: form.galleryImages,
        techStack: techInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        githubUrl: form.githubUrl || undefined,
        liveUrl: form.liveUrl || undefined,
        isFeatured: Boolean(form.isFeatured),
        category: form.category,
        projectDate: form.projectDate,
        displayOrder: Number(form.displayOrder) || 0,
        isPublished: Boolean(form.isPublished),
      };

      if (editingId) {
        await adminApi.updateProject(editingId, payload);
        toast.success('Project updated');
      } else {
        await adminApi.createProject(payload);
        toast.success('Project created');
      }

      setModalOpen(false);
      await loadProjects();
      await refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (p) => {
    try {
      await adminApi.updateProject(p._id, {
        title: p.title,
        shortDescription: p.shortDescription,
        detailedDescription: p.detailedDescription,
        category: p.category,
        techStack: p.techStack || [],
        isFeatured: !p.isFeatured,
        isPublished: p.isPublished,
        displayOrder: p.displayOrder || 0,
      });
      await loadProjects();
      await refresh();
      toast.success(p.isFeatured ? 'Removed from featured' : 'Marked as featured');
    } catch {
      toast.error('Failed to update project');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteProject(deleteTarget._id);
      toast.success('Project deleted');
      setDeleteTarget(null);
      await loadProjects();
      await refresh();
    } catch {
      toast.error('Failed to delete project');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="pg-display-small text-[#14213D]">PROJECTS MANAGEMENT</h1>
          <p className="text-sm text-[#4A5370]">
            Add, edit, feature, publish, and manage project galleries.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="pg-btn pg-btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {loading ? (
        <div className="pg-skeleton h-64 rounded-[14.4px]" />
      ) : projects.length === 0 ? (
        <div className="pg-card p-8 text-center text-sm text-[#4A5370]">No projects created yet.</div>
      ) : (
        <div className="space-y-4">
          {projects.map((p) => (
            <div key={p._id} className="pg-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                {p.coverImage?.url ? (
                  <img
                    src={p.coverImage.url}
                    alt={p.title}
                    className="w-20 h-14 object-cover rounded-[8px] border-2 border-[#14213D] shrink-0"
                  />
                ) : (
                  <div className="w-20 h-14 rounded-[8px] bg-[#FFD23F] border-2 border-[#14213D] flex items-center justify-center font-display text-lg shrink-0">
                    {p.title.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-extrabold text-base text-[#14213D] truncate">{p.title}</h2>
                    <span className="pg-badge bg-[#FFD23F]/60 text-[11px]">{p.category}</span>
                    <span className={`pg-badge text-[11px] ${p.isPublished ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#B91C1C]'}`}>
                      {p.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A5370] truncate mt-1">{p.shortDescription}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleFeatured(p)}
                  className={`p-2.5 rounded-[8px] border-2 border-[#14213D] ${
                    p.isFeatured ? 'bg-[#FFD23F]' : 'bg-[#FFFFFF]'
                  }`}
                  title="Toggle featured"
                >
                  <Star className={`w-4 h-4 ${p.isFeatured ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="pg-btn pg-btn-surface text-xs px-3 py-2"
                >
                  <Pencil className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(p)}
                  className="p-2.5 rounded-[8px] border-2 border-[#14213D] bg-[#FEE2E2] text-[#B91C1C]"
                  title="Delete project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Project Editor Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#14213D]/70 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-[#FFFFFF] border-[2.5px] border-[#14213D] rounded-[17.6px] shadow-[5px_5px_0_#14213D] p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto space-y-5"
          >
            <div className="flex items-center justify-between sticky top-0 bg-[#FFFFFF] pb-3 border-b-2 border-[#14213D]/15 z-10">
              <h2 className="pg-card-heading text-xl">
                {editingId ? 'Edit Project' : 'Create Project'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 border-2 border-[#14213D] rounded-[8px]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold mb-1">Project Title *</label>
                <input
                  type="text"
                  required
                  className="pg-input"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Category *</label>
                <input
                  type="text"
                  required
                  className="pg-input"
                  placeholder="Full-Stack Platform"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Project Date / Year</label>
                <input
                  type="text"
                  className="pg-input"
                  placeholder="2025"
                  value={form.projectDate}
                  onChange={(e) => setForm((f) => ({ ...f, projectDate: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Display Order</label>
                <input
                  type="number"
                  min={0}
                  className="pg-input"
                  value={form.displayOrder}
                  onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Short Description *</label>
              <textarea
                rows={2}
                required
                className="pg-input"
                value={form.shortDescription}
                onChange={(e) => setForm((f) => ({ ...f, shortDescription: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Detailed Description *</label>
              <textarea
                rows={5}
                required
                className="pg-input"
                value={form.detailedDescription}
                onChange={(e) => setForm((f) => ({ ...f, detailedDescription: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Technology Stack (comma-separated)</label>
              <input
                type="text"
                className="pg-input"
                placeholder="React, Node.js, Express.js, MongoDB"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold mb-1">GitHub URL</label>
                <input
                  type="url"
                  className="pg-input"
                  placeholder="https://github.com/..."
                  value={form.githubUrl}
                  onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Live Demo URL</label>
                <input
                  type="url"
                  className="pg-input"
                  placeholder="https://..."
                  value={form.liveUrl}
                  onChange={(e) => setForm((f) => ({ ...f, liveUrl: e.target.value }))}
                />
              </div>
            </div>

            <MediaPickerField
              label="Cover Image"
              value={form.coverImage}
              onChange={(val) => setForm((f) => ({ ...f, coverImage: val }))}
              folder="portfolio/projects"
            />

            {/* Gallery Images */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-extrabold text-[#14213D]">Project Gallery Images</label>
                <label className="pg-btn pg-btn-accent text-xs px-3 py-1.5 cursor-pointer">
                  {uploadingGallery ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  <span>{uploadingGallery ? 'Uploading...' : 'Upload Gallery Images'}</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleGalleryUpload}
                    disabled={uploadingGallery}
                    className="hidden"
                  />
                </label>
              </div>
              {form.galleryImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {form.galleryImages.map((img, idx) => (
                    <div key={idx} className="relative border-2 border-[#14213D] rounded-[8px] overflow-hidden">
                      <img src={img.url} alt="" className="w-full h-24 object-cover" />
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(idx)}
                        className="absolute top-1 right-1 p-1 rounded bg-[#FEE2E2] text-[#B91C1C] border border-[#14213D]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2 text-sm font-bold">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                />
                Featured Project
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-bold">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                />
                Published (visible publicly)
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t-2 border-[#14213D]/15">
              <button type="button" onClick={() => setModalOpen(false)} className="pg-btn pg-btn-surface">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="pg-btn pg-btn-primary">
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Permanently delete "${deleteTarget?.title}" and clean up unlinked images?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { MediaPickerField } from '../components/MediaPickerField.jsx';

const EMPTY_FORM = {
  title: '',
  issuingOrganization: '',
  issueDate: '',
  expiryDate: '',
  credentialId: '',
  credentialUrl: '',
  certificateMedia: { url: '', publicId: '', resourceType: 'image', alt: '', originalName: '', mediaId: null },
  description: '',
  displayOrder: 0,
  isPublished: true,
};

export const CertificationsAdminPage = () => {
  const { refresh } = usePortfolio();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      setItems((await adminApi.getCertifications()) || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({ ...EMPTY_FORM, ...item, certificateMedia: item.certificateMedia || EMPTY_FORM.certificateMedia });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        issuingOrganization: form.issuingOrganization,
        issueDate: form.issueDate,
        expiryDate: form.expiryDate,
        credentialId: form.credentialId,
        credentialUrl: form.credentialUrl || undefined,
        certificateMedia: form.certificateMedia,
        description: form.description,
        displayOrder: Number(form.displayOrder) || 0,
        isPublished: Boolean(form.isPublished),
      };
      if (editingId) {
        await adminApi.updateCertification(editingId, payload);
        toast.success('Certification updated');
      } else {
        await adminApi.createCertification(payload);
        toast.success('Certification created');
      }
      setModalOpen(false);
      await load();
      await refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save certification');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteCertification(deleteTarget._id);
      toast.success('Certification deleted');
      setDeleteTarget(null);
      await load();
      await refresh();
    } catch {
      toast.error('Failed to delete certification');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="pg-display-small text-[#14213D]">CERTIFICATIONS MANAGEMENT</h1>
          <p className="text-sm text-[#4A5370]">Manage verified certifications, issuing organizations, and uploaded certificates.</p>
        </div>
        <button type="button" onClick={openCreate} className="pg-btn pg-btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Certification</span>
        </button>
      </div>

      {loading ? (
        <div className="pg-skeleton h-64 rounded-[14.4px]" />
      ) : items.length === 0 ? (
        <div className="pg-card p-8 text-center text-sm text-[#4A5370]">No certifications added yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={item._id} className="pg-card p-5 flex items-start justify-between gap-4">
              <div>
                <span className="pg-badge bg-[#FFD23F] text-xs mb-1.5">{item.issueDate}</span>
                <h2 className="font-extrabold text-base text-[#14213D]">{item.title}</h2>
                <p className="text-sm text-[#4A5370]">{item.issuingOrganization}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" onClick={() => openEdit(item)} className="p-2 rounded-[8px] border-2 border-[#14213D] hover:bg-[#FFD23F]">
                  <Pencil className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setDeleteTarget(item)} className="p-2 rounded-[8px] border-2 border-[#14213D] bg-[#FEE2E2] text-[#B91C1C]">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#14213D]/70 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSave} className="bg-[#FFFFFF] border-[2.5px] border-[#14213D] rounded-[17.6px] shadow-[5px_5px_0_#14213D] p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="pg-card-heading">{editingId ? 'Edit Certification' : 'Add Certification'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 border-2 border-[#14213D] rounded-[8px]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold mb-1">Title *</label>
                <input type="text" required className="pg-input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Issuing Organization *</label>
                <input type="text" required className="pg-input" value={form.issuingOrganization} onChange={(e) => setForm((f) => ({ ...f, issuingOrganization: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Issue Date *</label>
                <input type="text" required placeholder="Aug 2025" className="pg-input" value={form.issueDate} onChange={(e) => setForm((f) => ({ ...f, issueDate: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Credential ID</label>
                <input type="text" className="pg-input" value={form.credentialId} onChange={(e) => setForm((f) => ({ ...f, credentialId: e.target.value }))} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Credential Verification URL</label>
              <input type="url" className="pg-input" placeholder="https://..." value={form.credentialUrl} onChange={(e) => setForm((f) => ({ ...f, credentialUrl: e.target.value }))} />
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Description</label>
              <textarea rows={2} className="pg-input" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>

            <MediaPickerField
              label="Certificate Image or PDF"
              value={form.certificateMedia}
              onChange={(val) => setForm((f) => ({ ...f, certificateMedia: val }))}
              folder="portfolio/certificates"
              accept="image/*,application/pdf"
            />

            <div className="flex flex-wrap gap-6 items-center">
              <label className="inline-flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))} />
                Published
              </label>
              <div className="flex items-center gap-2">
                <label className="text-xs font-extrabold">Order:</label>
                <input type="number" className="pg-input w-20" value={form.displayOrder} onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))} />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="pg-btn pg-btn-surface">Cancel</button>
              <button type="submit" disabled={saving} className="pg-btn pg-btn-primary">{saving ? 'Saving...' : 'Save Certification'}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Certification"
        description={`Delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

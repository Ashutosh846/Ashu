import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';

const TYPES = ['Work Experience', 'Internship', 'Leadership', 'Achievement'];

const EMPTY_FORM = {
  type: 'Work Experience',
  organization: '',
  position: '',
  location: '',
  description: '',
  highlights: [],
  startDate: '',
  endDate: '',
  isCurrent: false,
  displayOrder: 0,
  isPublished: true,
};

export const ExperienceAdminPage = () => {
  const { refresh } = usePortfolio();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [highlightsText, setHighlightsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      setItems((await adminApi.getExperience()) || []);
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
    setHighlightsText('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({ ...EMPTY_FORM, ...item });
    setHighlightsText((item.highlights || []).join('\n'));
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        type: form.type,
        organization: form.organization,
        position: form.position,
        location: form.location,
        description: form.description,
        highlights: highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        startDate: form.startDate,
        endDate: form.isCurrent ? '' : form.endDate,
        isCurrent: Boolean(form.isCurrent),
        displayOrder: Number(form.displayOrder) || 0,
        isPublished: Boolean(form.isPublished),
      };

      if (editingId) {
        await adminApi.updateExperience(editingId, payload);
        toast.success('Experience updated');
      } else {
        await adminApi.createExperience(payload);
        toast.success('Experience created');
      }
      setModalOpen(false);
      await load();
      await refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save experience');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteExperience(deleteTarget._id);
      toast.success('Experience deleted');
      setDeleteTarget(null);
      await load();
      await refresh();
    } catch {
      toast.error('Failed to delete experience');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="pg-display-small text-[#14213D]">EXPERIENCE & LEADERSHIP</h1>
          <p className="text-sm text-[#4A5370]">Manage work history, internships, leadership, and achievements.</p>
        </div>
        <button type="button" onClick={openCreate} className="pg-btn pg-btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Entry</span>
        </button>
      </div>

      {loading ? (
        <div className="pg-skeleton h-64 rounded-[14.4px]" />
      ) : items.length === 0 ? (
        <div className="pg-card p-8 text-center text-sm text-[#4A5370]">No experience entries yet.</div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item._id} className="pg-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="pg-badge bg-[#FFD23F] text-xs">{item.type}</span>
                  <span className="text-xs font-bold text-[#4A5370]">
                    {item.startDate} — {item.isCurrent ? 'Present' : item.endDate}
                  </span>
                </div>
                <h2 className="font-extrabold text-base text-[#14213D]">{item.position}</h2>
                <p className="text-sm font-semibold text-[#4A5370]">{item.organization}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => openEdit(item)} className="pg-btn pg-btn-surface text-xs px-3 py-2">
                  <Pencil className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="p-2.5 rounded-[8px] border-2 border-[#14213D] bg-[#FEE2E2] text-[#B91C1C]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#14213D]/70 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSave} className="bg-[#FFFFFF] border-[2.5px] border-[#14213D] rounded-[17.6px] shadow-[5px_5px_0_#14213D] p-6 max-w-2xl w-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="pg-card-heading">{editingId ? 'Edit Experience' : 'Add Experience'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 border-2 border-[#14213D] rounded-[8px]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold mb-1">Type</label>
                <select className="pg-input" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                  {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Organization *</label>
                <input type="text" required className="pg-input" value={form.organization} onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Position / Role *</label>
                <input type="text" required className="pg-input" value={form.position} onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Location</label>
                <input type="text" className="pg-input" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Start Date *</label>
                <input type="text" required placeholder="Jan 2024" className="pg-input" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">End Date</label>
                <input type="text" disabled={form.isCurrent} placeholder="Dec 2024" className="pg-input" value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Description *</label>
              <textarea rows={3} required className="pg-input" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Key Highlights (one per line)</label>
              <textarea rows={3} className="pg-input" value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
            </div>

            <div className="flex flex-wrap gap-6 items-center">
              <label className="inline-flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" checked={form.isCurrent} onChange={(e) => setForm((f) => ({ ...f, isCurrent: e.target.checked }))} />
                Currently working here
              </label>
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
              <button type="submit" disabled={saving} className="pg-btn pg-btn-primary">{saving ? 'Saving...' : 'Save Entry'}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Experience Entry"
        description={`Delete "${deleteTarget?.position}" at ${deleteTarget?.organization}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

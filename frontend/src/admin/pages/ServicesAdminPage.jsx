import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { DynamicIcon, AVAILABLE_ICON_NAMES } from '../../utils/iconMap.jsx';

const EMPTY_FORM = {
  title: '',
  description: '',
  icon: 'Layers',
  features: [],
  displayOrder: 0,
  isPublished: true,
};

export const ServicesAdminPage = () => {
  const { refresh } = usePortfolio();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [featuresText, setFeaturesText] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      setItems((await adminApi.getServices()) || []);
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
    setFeaturesText('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({ ...EMPTY_FORM, ...item });
    setFeaturesText((item.features || []).join('\n'));
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        icon: form.icon,
        features: featuresText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        displayOrder: Number(form.displayOrder) || 0,
        isPublished: Boolean(form.isPublished),
      };
      if (editingId) {
        await adminApi.updateService(editingId, payload);
        toast.success('Service updated');
      } else {
        await adminApi.createService(payload);
        toast.success('Service created');
      }
      setModalOpen(false);
      await load();
      await refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save service');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteService(deleteTarget._id);
      toast.success('Service deleted');
      setDeleteTarget(null);
      await load();
      await refresh();
    } catch {
      toast.error('Failed to delete service');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="pg-display-small text-[#14213D]">SERVICES MANAGEMENT</h1>
          <p className="text-sm text-[#4A5370]">Configure "What I Do" service cards, icons, and deliverables.</p>
        </div>
        <button type="button" onClick={openCreate} className="pg-btn pg-btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {loading ? (
        <div className="pg-skeleton h-64 rounded-[14.4px]" />
      ) : items.length === 0 ? (
        <div className="pg-card p-8 text-center text-sm text-[#4A5370]">No services added yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={item._id} className="pg-card p-5 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-[8px] bg-[#FFD23F] border-2 border-[#14213D] flex items-center justify-center shrink-0">
                  <DynamicIcon name={item.icon} className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-extrabold text-base text-[#14213D]">{item.title}</h2>
                  <p className="text-xs text-[#4A5370] mt-1 line-clamp-2">{item.description}</p>
                </div>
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
        <div className="fixed inset-0 z-50 bg-[#14213D]/70 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-[#FFFFFF] border-[2.5px] border-[#14213D] rounded-[17.6px] shadow-[5px_5px_0_#14213D] p-6 max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="pg-card-heading">{editingId ? 'Edit Service' : 'Add Service'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 border-2 border-[#14213D] rounded-[8px]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Service Title *</label>
              <input type="text" required className="pg-input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold mb-1">Icon</label>
                <select className="pg-input" value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}>
                  {AVAILABLE_ICON_NAMES.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Display Order</label>
                <input type="number" className="pg-input" value={form.displayOrder} onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Description *</label>
              <textarea rows={3} required className="pg-input" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Deliverables / Features (one per line)</label>
              <textarea rows={3} className="pg-input" value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} />
            </div>

            <label className="inline-flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))} />
              Published
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="pg-btn pg-btn-surface">Cancel</button>
              <button type="submit" disabled={saving} className="pg-btn pg-btn-primary">{saving ? 'Saving...' : 'Save Service'}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Service"
        description={`Delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

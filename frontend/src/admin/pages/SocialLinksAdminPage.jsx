import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { DynamicIcon, AVAILABLE_ICON_NAMES } from '../../utils/iconMap.jsx';

const EMPTY_FORM = {
  platform: 'GitHub',
  label: '',
  url: '',
  icon: 'Github',
  displayOrder: 0,
  isVisible: true,
};

export const SocialLinksAdminPage = () => {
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
      setItems((await adminApi.getSocialLinks()) || []);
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
    setForm({ ...EMPTY_FORM, ...item });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        platform: form.platform,
        label: form.label,
        url: form.url,
        icon: form.icon,
        displayOrder: Number(form.displayOrder) || 0,
        isVisible: Boolean(form.isVisible),
      };
      if (editingId) {
        await adminApi.updateSocialLink(editingId, payload);
        toast.success('Social link updated');
      } else {
        await adminApi.createSocialLink(payload);
        toast.success('Social link added');
      }
      setModalOpen(false);
      await load();
      await refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save link');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteSocialLink(deleteTarget._id);
      toast.success('Social link deleted');
      setDeleteTarget(null);
      await load();
      await refresh();
    } catch {
      toast.error('Failed to delete link');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="pg-display-small text-[#14213D]">SOCIAL LINKS</h1>
          <p className="text-sm text-[#4A5370]">Manage LinkedIn, GitHub, Instagram, X, and other external links.</p>
        </div>
        <button type="button" onClick={openCreate} className="pg-btn pg-btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Social Link</span>
        </button>
      </div>

      {loading ? (
        <div className="pg-skeleton h-48 rounded-[14.4px]" />
      ) : items.length === 0 ? (
        <div className="pg-card p-8 text-center text-sm text-[#4A5370]">No social links added yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={item._id} className="pg-card p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-[8px] bg-[#FFD23F] border-2 border-[#14213D] flex items-center justify-center shrink-0">
                  <DynamicIcon name={item.icon || item.platform} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-extrabold text-sm text-[#14213D]">{item.label || item.platform}</p>
                  <p className="text-xs text-[#4A5370] truncate">{item.url}</p>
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
          <form onSubmit={handleSave} className="bg-[#FFFFFF] border-[2.5px] border-[#14213D] rounded-[17.6px] shadow-[5px_5px_0_#14213D] p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="pg-card-heading">{editingId ? 'Edit Social Link' : 'Add Social Link'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 border-2 border-[#14213D] rounded-[8px]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Platform *</label>
              <input type="text" required placeholder="GitHub" className="pg-input" value={form.platform} onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-extrabold mb-1">Display Label</label>
              <input type="text" placeholder="GitHub" className="pg-input" value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-extrabold mb-1">Profile URL *</label>
              <input type="url" required placeholder="https://github.com/username" className="pg-input" value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold mb-1">Icon</label>
                <select className="pg-input" value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}>
                  {AVAILABLE_ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Order</label>
                <input type="number" className="pg-input" value={form.displayOrder} onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))} />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" checked={form.isVisible} onChange={(e) => setForm((f) => ({ ...f, isVisible: e.target.checked }))} />
              Visible publicly
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="pg-btn pg-btn-surface">Cancel</button>
              <button type="submit" disabled={saving} className="pg-btn pg-btn-primary">{saving ? 'Saving...' : 'Save Link'}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Social Link"
        description={`Remove ${deleteTarget?.platform} link?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

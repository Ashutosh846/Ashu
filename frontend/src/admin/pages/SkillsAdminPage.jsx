import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, Eye, EyeOff, X } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { DynamicIcon, AVAILABLE_ICON_NAMES } from '../../utils/iconMap.jsx';

const CATEGORIES = [
  'Frontend Development',
  'Backend Development',
  'Programming Languages',
  'Databases',
  'Cloud & DevOps',
  'Tools & Technologies',
];

const EMPTY_FORM = {
  name: '',
  icon: 'Code2',
  iconUrl: '',
  category: 'Frontend Development',
  proficiency: '',
  displayOrder: 0,
  isVisible: true,
};

export const SkillsAdminPage = () => {
  const { refresh } = usePortfolio();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadItems = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getSkills();
      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name,
      icon: item.icon || 'Code2',
      iconUrl: item.iconUrl || '',
      category: item.category,
      proficiency: item.proficiency || '',
      displayOrder: item.displayOrder || 0,
      isVisible: item.isVisible !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, displayOrder: Number(form.displayOrder) || 0 };
      if (!payload.iconUrl) delete payload.iconUrl;
      if (editingId) {
        await adminApi.updateSkill(editingId, payload);
        toast.success('Skill updated');
      } else {
        await adminApi.createSkill(payload);
        toast.success('Skill created');
      }
      setModalOpen(false);
      await loadItems();
      await refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save skill');
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (item) => {
    try {
      await adminApi.updateSkill(item._id, {
        name: item.name,
        icon: item.icon,
        category: item.category,
        proficiency: item.proficiency || '',
        displayOrder: item.displayOrder || 0,
        isVisible: !item.isVisible,
      });
      await loadItems();
      await refresh();
      toast.success(item.isVisible ? 'Skill hidden' : 'Skill visible');
    } catch {
      toast.error('Failed to toggle visibility');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteSkill(deleteTarget._id);
      toast.success('Skill deleted');
      setDeleteTarget(null);
      await loadItems();
      await refresh();
    } catch {
      toast.error('Failed to delete skill');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="pg-display-small text-[#14213D]">SKILLS MANAGEMENT</h1>
          <p className="text-sm text-[#4A5370]">Categorized skills, icons, display order, and visibility.</p>
        </div>
        <button type="button" onClick={openCreate} className="pg-btn pg-btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {loading ? (
        <div className="pg-skeleton h-64 rounded-[14.4px]" />
      ) : items.length === 0 ? (
        <div className="pg-card p-8 text-center text-sm text-[#4A5370]">No skills added yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item._id} className="pg-card p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-[8px] bg-[#FFD23F] border-2 border-[#14213D] flex items-center justify-center shrink-0">
                  <DynamicIcon name={item.icon} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-extrabold text-sm text-[#14213D] truncate">{item.name}</p>
                  <p className="text-xs text-[#4A5370] truncate">
                    #{item.displayOrder} · {item.category}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleVisibility(item)}
                  className="p-2 rounded-[8px] border border-[#14213D] hover:bg-[#FFD23F]"
                  title={item.isVisible ? 'Hide skill' : 'Show skill'}
                >
                  {item.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-[#B91C1C]" />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="p-2 rounded-[8px] border border-[#14213D] hover:bg-[#FFD23F]"
                  title="Edit"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="p-2 rounded-[8px] border border-[#14213D] bg-[#FEE2E2] text-[#B91C1C]"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#14213D]/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-[#FFFFFF] border-[2.5px] border-[#14213D] rounded-[17.6px] shadow-[5px_5px_0_#14213D] p-6 max-w-lg w-full space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="pg-card-heading">{editingId ? 'Edit Skill' : 'Add Skill'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 border-2 border-[#14213D] rounded-[8px]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Skill Name *</label>
              <input
                type="text"
                required
                className="pg-input"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold mb-1">Category *</label>
                <select
                  className="pg-input"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Icon</label>
                <select
                  className="pg-input"
                  value={form.icon}
                  onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
                >
                  {AVAILABLE_ICON_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold mb-1">Proficiency Label (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Advanced"
                  className="pg-input"
                  value={form.proficiency}
                  onChange={(e) => setForm((f) => ({ ...f, proficiency: e.target.value }))}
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

            <label className="inline-flex items-center gap-2 text-sm font-bold">
              <input
                type="checkbox"
                checked={form.isVisible}
                onChange={(e) => setForm((f) => ({ ...f, isVisible: e.target.checked }))}
              />
              Visible on public website
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="pg-btn pg-btn-surface">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="pg-btn pg-btn-primary">
                {saving ? 'Saving...' : 'Save Skill'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Skill"
        description={`Remove "${deleteTarget?.name}" from your skills list?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

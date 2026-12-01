import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';

const EMPTY_FORM = {
  institution: '',
  degree: '',
  fieldOfStudy: '',
  grade: '',
  location: '',
  description: '',
  startDate: '',
  endDate: '',
  isCurrent: false,
  displayOrder: 0,
  isPublished: true,
};

export const EducationAdminPage = () => {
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
      setItems((await adminApi.getEducation()) || []);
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
        institution: form.institution,
        degree: form.degree,
        fieldOfStudy: form.fieldOfStudy,
        grade: form.grade,
        location: form.location,
        description: form.description,
        startDate: form.startDate,
        endDate: form.isCurrent ? '' : form.endDate,
        isCurrent: Boolean(form.isCurrent),
        displayOrder: Number(form.displayOrder) || 0,
        isPublished: Boolean(form.isPublished),
      };
      if (editingId) {
        await adminApi.updateEducation(editingId, payload);
        toast.success('Education updated');
      } else {
        await adminApi.createEducation(payload);
        toast.success('Education added');
      }
      setModalOpen(false);
      await load();
      await refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save education');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteEducation(deleteTarget._id);
      toast.success('Education deleted');
      setDeleteTarget(null);
      await load();
      await refresh();
    } catch {
      toast.error('Failed to delete education');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="pg-display-small text-[#14213D]">EDUCATION MANAGEMENT</h1>
          <p className="text-sm text-[#4A5370]">Manage academic degrees, institutions, and grades.</p>
        </div>
        <button type="button" onClick={openCreate} className="pg-btn pg-btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add Education</span>
        </button>
      </div>

      {loading ? (
        <div className="pg-skeleton h-64 rounded-[14.4px]" />
      ) : items.length === 0 ? (
        <div className="pg-card p-8 text-center text-sm text-[#4A5370]">No education entries yet.</div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item._id} className="pg-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-extrabold text-base text-[#14213D]">{item.degree}</h2>
                <p className="text-sm font-semibold text-[#4A5370]">{item.institution}</p>
                <p className="text-xs font-bold text-[#4A5370] mt-1">
                  {item.startDate} — {item.isCurrent ? 'Present' : item.endDate} {item.grade ? `· ${item.grade}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => openEdit(item)} className="pg-btn pg-btn-surface text-xs px-3 py-2">
                  <Pencil className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button type="button" onClick={() => setDeleteTarget(item)} className="p-2.5 rounded-[8px] border-2 border-[#14213D] bg-[#FEE2E2] text-[#B91C1C]">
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
              <h2 className="pg-card-heading">{editingId ? 'Edit Education' : 'Add Education'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 border-2 border-[#14213D] rounded-[8px]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold mb-1">Institution *</label>
                <input type="text" required className="pg-input" value={form.institution} onChange={(e) => setForm((f) => ({ ...f, institution: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Degree *</label>
                <input type="text" required className="pg-input" value={form.degree} onChange={(e) => setForm((f) => ({ ...f, degree: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Field of Study</label>
                <input type="text" className="pg-input" value={form.fieldOfStudy} onChange={(e) => setForm((f) => ({ ...f, fieldOfStudy: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Grade / CGPA</label>
                <input type="text" className="pg-input" value={form.grade} onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Start Year/Date *</label>
                <input type="text" required className="pg-input" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">End Year/Date</label>
                <input type="text" disabled={form.isCurrent} className="pg-input" value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Description</label>
              <textarea rows={3} className="pg-input" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>

            <div className="flex flex-wrap gap-6 items-center">
              <label className="inline-flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" checked={form.isCurrent} onChange={(e) => setForm((f) => ({ ...f, isCurrent: e.target.checked }))} />
                Currently enrolled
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
              <button type="submit" disabled={saving} className="pg-btn pg-btn-primary">{saving ? 'Saving...' : 'Save Education'}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Education Entry"
        description={`Delete "${deleteTarget?.degree}" from ${deleteTarget?.institution}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

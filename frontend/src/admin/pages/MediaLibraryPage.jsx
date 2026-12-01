import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { Upload, Trash2, Copy, FileText, ExternalLink, Loader2 } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';

export const MediaLibraryPage = () => {
  const [media, setMedia] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const items = await adminApi.getMedia({ resourceType: filterType });
      setMedia(items || []);
    } catch {
      toast.error('Failed to fetch media library');
    } finally {
      setLoading(false);
    }
  }, [filterType]);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    formData.append('folder', 'portfolio/library');

    setUploading(true);
    try {
      await adminApi.uploadMultipleMedia(formData);
      toast.success('Uploaded to Cloudinary');
      loadMedia();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteMedia(deleteTarget._id, true);
      toast.success('Media deleted from Cloudinary and database');
      setDeleteTarget(null);
      loadMedia();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete media');
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url);
    toast.success('URL copied to clipboard');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="pg-display-small text-[#14213D]">MEDIA LIBRARY</h1>
          <p className="text-sm text-[#4A5370]">
            Cloudinary-backed asset storage for images, certificates, and resume PDFs.
          </p>
        </div>

        <label className="pg-btn pg-btn-primary cursor-pointer">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>{uploading ? 'Uploading...' : 'Upload Files'}</span>
          <input
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'All Assets' },
          { id: 'image', label: 'Images' },
          { id: 'raw', label: 'Documents (PDF/DOC)' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterType(tab.id)}
            className={`pg-btn text-xs ${filterType === tab.id ? 'pg-btn-primary' : 'pg-btn-surface'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="pg-skeleton h-64 rounded-[14.4px]" />
      ) : media.length === 0 ? (
        <div className="pg-card p-8 text-center text-sm text-[#4A5370]">
          No media assets uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {media.map((item) => (
            <div key={item._id} className="pg-card overflow-hidden flex flex-col justify-between">
              <div className="h-40 bg-[#FFD23F]/25 border-b-2 border-[#14213D] flex items-center justify-center overflow-hidden">
                {item.resourceType === 'raw' ? (
                  <FileText className="w-12 h-12 text-[#14213D]" />
                ) : (
                  <img src={item.url} alt={item.title} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="p-3.5 space-y-2.5">
                <div>
                  <p className="font-extrabold text-xs text-[#14213D] truncate">{item.title}</p>
                  <p className="text-[11px] text-[#4A5370]">
                    {item.format?.toUpperCase() || item.resourceType} ·{' '}
                    {Math.round((item.bytes || 0) / 1024)} KB
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyUrl(item.url)}
                      className="p-2 rounded-[8px] border border-[#14213D] hover:bg-[#FFD23F]"
                      title="Copy URL"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-[8px] border border-[#14213D] hover:bg-[#FFD23F]"
                      title="Open in new tab"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="p-2 rounded-[8px] border border-[#14213D] bg-[#FEE2E2] text-[#B91C1C]"
                    title="Delete asset"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        description={`Permanently delete "${deleteTarget?.title}" from Cloudinary and Media Library?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

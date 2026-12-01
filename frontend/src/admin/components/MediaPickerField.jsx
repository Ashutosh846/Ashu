import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Upload, FolderOpen, Trash2, FileText, X, Loader2, Check } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';

export const MediaPickerField = ({
  label,
  value,
  onChange,
  accept = 'image/*',
  folder = 'portfolio',
  isDocument = false,
}) => {
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryItems, setLibraryItems] = useState([]);
  const [loadingLib, setLoadingLib] = useState(false);

  const loadLibrary = async () => {
    setLoadingLib(true);
    try {
      const items = await adminApi.getMedia({
        resourceType: isDocument ? 'raw' : 'image',
      });
      setLibraryItems(items || []);
    } catch {
      toast.error('Failed to load media library');
    } finally {
      setLoadingLib(false);
    }
  };

  useEffect(() => {
    if (libraryOpen) loadLibrary();
  }, [libraryOpen]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    setUploading(true);
    try {
      const res = await adminApi.uploadMedia(formData);
      const uploaded = res.data;
      onChange({
        url: uploaded.url,
        publicId: uploaded.publicId,
        resourceType: uploaded.resourceType,
        originalName: uploaded.originalName,
        alt: uploaded.altText || '',
        mediaId: uploaded._id,
      });
      toast.success('Uploaded to Cloudinary');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSelectExisting = (item) => {
    onChange({
      url: item.url,
      publicId: item.publicId,
      resourceType: item.resourceType,
      originalName: item.originalName,
      alt: item.altText || '',
      mediaId: item._id,
    });
    setLibraryOpen(false);
  };

  const handleClear = () => {
    onChange({ url: '', publicId: '', resourceType: isDocument ? 'raw' : 'image', alt: '', originalName: '', mediaId: null });
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-sm font-extrabold text-[#14213D]">{label}</label>}

      <div className="p-4 rounded-[11.2px] border-2 border-[#14213D] bg-[#FFFFFF] space-y-3">
        {value?.url ? (
          <div className="flex items-center justify-between gap-3 p-2.5 rounded-[8px] bg-[#FFD23F]/25 border border-[#14213D]">
            <div className="flex items-center gap-3 min-w-0">
              {isDocument || value.resourceType === 'raw' ? (
                <div className="w-12 h-12 rounded-[8px] bg-[#FFFFFF] border border-[#14213D] flex items-center justify-center shrink-0">
                  <FileText className="w-6 h-6 text-[#14213D]" />
                </div>
              ) : (
                <img
                  src={value.url}
                  alt={value.alt || 'Selected media'}
                  className="w-14 h-14 rounded-[8px] object-cover border border-[#14213D] shrink-0"
                />
              )}
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#14213D] truncate">
                  {value.originalName || 'Uploaded Asset'}
                </p>
                <a
                  href={value.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#4A5370] underline truncate block"
                >
                  Open Asset
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="p-2 rounded-[8px] border border-[#14213D] bg-[#FEE2E2] text-[#B91C1C] hover:bg-[#FECACA]"
              title="Remove media link"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <p className="text-xs text-[#4A5370]">No media selected yet.</p>
        )}

        <div className="flex flex-wrap gap-2">
          <label className="pg-btn pg-btn-accent text-xs px-3.5 py-2 cursor-pointer">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{uploading ? 'Uploading...' : 'Upload New'}</span>
            <input
              type="file"
              accept={accept}
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => setLibraryOpen(true)}
            className="pg-btn pg-btn-surface text-xs px-3.5 py-2"
          >
            <FolderOpen className="w-4 h-4" />
            <span>Choose from Library</span>
          </button>
        </div>
      </div>

      {/* Media Library Picker Modal */}
      {libraryOpen && (
        <div className="fixed inset-0 z-50 bg-[#14213D]/70 flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border-[2.5px] border-[#14213D] rounded-[17.6px] shadow-[5px_5px_0_#14213D] max-w-3xl w-full max-h-[82vh] flex flex-col">
            <div className="p-5 border-b-2 border-[#14213D] flex items-center justify-between">
              <h3 className="pg-card-heading text-[#14213D]">Select from Media Library</h3>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="p-1.5 rounded-[8px] border-2 border-[#14213D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {loadingLib ? (
                <p className="text-sm text-[#4A5370]">Loading media assets...</p>
              ) : libraryItems.length === 0 ? (
                <p className="text-sm text-[#4A5370]">No assets found in this category. Upload one first.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {libraryItems.map((item) => {
                    const selected = value?.mediaId === item._id || value?.url === item.url;
                    return (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => handleSelectExisting(item)}
                        className={`relative p-2 rounded-[11.2px] border-2 text-left transition-all ${
                          selected
                            ? 'border-[#14213D] bg-[#FFD23F] shadow-[3px_3px_0_#14213D]'
                            : 'border-[#14213D]/30 hover:border-[#14213D]'
                        }`}
                      >
                        {item.resourceType === 'raw' ? (
                          <div className="h-24 rounded-[8px] bg-[#FFD23F]/30 flex items-center justify-center">
                            <FileText className="w-8 h-8 text-[#14213D]" />
                          </div>
                        ) : (
                          <img
                            src={item.url}
                            alt={item.title}
                            className="w-full h-24 object-cover rounded-[8px]"
                          />
                        )}
                        <p className="mt-1.5 text-xs font-bold truncate text-[#14213D]">{item.title}</p>
                        {selected && (
                          <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-[#14213D] text-[#FFFFFF] flex items-center justify-center">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

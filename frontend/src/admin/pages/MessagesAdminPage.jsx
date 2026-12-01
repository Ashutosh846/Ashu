import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { Search, MailOpen, Mail, Archive, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/portfolioApi.js';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';

export const MessagesAdminPage = () => {
  const [messages, setMessages] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getMessages({
        status: statusFilter,
        search: search.trim() || undefined,
      });
      setMessages(res.data || []);
    } catch {
      toast.error('Failed to load contact messages');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const updateStatus = async (id, status) => {
    try {
      await adminApi.updateMessageStatus(id, status);
      toast.success(`Marked as ${status}`);
      loadMessages();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteMessage(deleteTarget._id);
      toast.success('Message deleted');
      setDeleteTarget(null);
      loadMessages();
    } catch {
      toast.error('Failed to delete message');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="pg-display-small text-[#14213D]">CONTACT MESSAGES</h1>
        <p className="text-sm text-[#4A5370]">Review, filter, archive, and manage portfolio inquiries.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {['all', 'unread', 'read', 'archived'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`pg-btn text-xs capitalize ${
                statusFilter === status ? 'pg-btn-primary' : 'pg-btn-surface'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#4A5370]" />
          <input
            type="search"
            placeholder="Search messages..."
            className="pg-input pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="pg-skeleton h-64 rounded-[14.4px]" />
      ) : messages.length === 0 ? (
        <div className="pg-card p-8 text-center text-sm text-[#4A5370]">No messages match your filter.</div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg._id} className="pg-card p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`pg-badge text-[11px] uppercase ${
                        msg.status === 'unread'
                          ? 'bg-[#FFD23F] text-[#14213D]'
                          : msg.status === 'archived'
                          ? 'bg-[#14213D] text-[#FFFFFF]'
                          : 'bg-[#FFFFFF]'
                      }`}
                    >
                      {msg.status}
                    </span>
                    <span className="text-xs text-[#4A5370]">
                      {new Date(msg.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h2 className="font-extrabold text-base text-[#14213D]">{msg.subject}</h2>
                  <p className="text-xs font-bold text-[#4A5370]">
                    From: {msg.name} &lt;{msg.email}&gt;
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {msg.status !== 'read' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(msg._id, 'read')}
                      className="pg-btn pg-btn-surface text-xs px-3 py-1.5"
                    >
                      <MailOpen className="w-3.5 h-3.5" />
                      <span>Mark Read</span>
                    </button>
                  )}
                  {msg.status !== 'unread' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(msg._id, 'unread')}
                      className="pg-btn pg-btn-accent text-xs px-3 py-1.5"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Unread</span>
                    </button>
                  )}
                  {msg.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(msg._id, 'archived')}
                      className="pg-btn pg-btn-surface text-xs px-3 py-1.5"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>Archive</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(msg)}
                    className="p-2.5 rounded-[8px] border-2 border-[#14213D] bg-[#FEE2E2] text-[#B91C1C]"
                    title="Delete message"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-[#14213D] whitespace-pre-wrap bg-[#FFD23F]/15 p-3.5 rounded-[8px] border border-[#14213D]/20">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message"
        description={`Delete inquiry "${deleteTarget?.subject}" from ${deleteTarget?.name}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

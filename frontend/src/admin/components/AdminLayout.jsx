import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  LayoutDashboard,
  User,
  Sparkles,
  BookOpen,
  Code2,
  FolderKanban,
  Briefcase,
  GraduationCap,
  Award,
  Layers,
  Share2,
  Mail,
  Settings,
  Image,
  LogOut,
  ExternalLink,
  Menu,
  X,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import { authApi } from '../../services/portfolioApi.js';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', label: 'Profile', icon: User },
  { to: '/admin/hero', label: 'Hero Section', icon: Sparkles },
  { to: '/admin/about', label: 'About Section', icon: BookOpen },
  { to: '/admin/skills', label: 'Skills', icon: Code2 },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/services', label: 'Services', icon: Layers },
  { to: '/admin/social-links', label: 'Social Links', icon: Share2 },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/media', label: 'Media Library', icon: Image },
  { to: '/admin/settings', label: 'Site Settings', icon: Settings },
];

export const AdminLayout = () => {
  const { admin, logout } = useAuth();
  const { refresh } = usePortfolio();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [savingPw, setSavingPw] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/admin/login');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      await authApi.changePassword(pwForm);
      toast.success('Password updated');
      setPwModalOpen(false);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setSavingPw(false);
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b-[2.5px] border-[#14213D] bg-[#FFD23F]">
        <p className="font-display text-2xl text-[#14213D] tracking-wide">PORTFOLIO CMS</p>
        <p className="text-xs font-bold text-[#14213D]/80 truncate mt-0.5">{admin?.email}</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-[11.2px] text-sm font-bold border-2 transition-all min-h-[44px] ${
                  isActive
                    ? 'bg-[#FFD23F] border-[#14213D] text-[#14213D] shadow-[3px_3px_0_#14213D]'
                    : 'border-transparent text-[#14213D]/80 hover:bg-[#FFD23F]/30 hover:text-[#14213D]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t-[2.5px] border-[#14213D] space-y-2 bg-[#FFFFFF]">
        <button
          type="button"
          onClick={() => setPwModalOpen(true)}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-[8px] border-2 border-[#14213D] text-xs font-extrabold text-[#14213D] hover:bg-[#FFD23F]/40"
        >
          <KeyRound className="w-4 h-4" />
          <span>Change Password</span>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-[8px] border-2 border-[#14213D] bg-[#14213D] text-[#FFFFFF] text-xs font-extrabold hover:bg-[#B91C1C]"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFDF5] text-[#14213D] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#FFFFFF] border-r-[3px] border-[#14213D] sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 bg-[#FFFFFF] border-r-[3px] border-[#14213D] h-full">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-[#14213D]/60" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-[#FFFFFF] border-b-[2.5px] border-[#14213D] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((s) => !s)}
              className="lg:hidden w-10 h-10 rounded-[8px] border-2 border-[#14213D] flex items-center justify-center"
              aria-label="Toggle admin menu"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <span className="font-extrabold text-sm sm:text-base text-[#14213D]">
              Admin Control Center
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                refresh();
                toast.success('Public cache refreshed');
              }}
              className="pg-btn pg-btn-surface text-xs px-3 py-1.5"
            >
              Sync Public Data
            </button>
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="pg-btn pg-btn-accent text-xs px-3.5 py-1.5"
            >
              <span>View Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Password Modal */}
      {pwModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#14213D]/70 flex items-center justify-center p-4">
          <form
            onSubmit={handlePasswordChange}
            className="bg-[#FFFFFF] border-[2.5px] border-[#14213D] rounded-[17.6px] shadow-[5px_5px_0_#14213D] p-6 max-w-md w-full space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="pg-card-heading text-[#14213D]">Change Admin Password</h2>
              <button
                type="button"
                onClick={() => setPwModalOpen(false)}
                className="p-1 border-2 border-[#14213D] rounded-[8px]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Current Password</label>
              <input
                type="password"
                required
                className="pg-input"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">New Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                className="pg-input"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPwModalOpen(false)}
                className="pg-btn pg-btn-surface text-xs"
              >
                Cancel
              </button>
              <button type="submit" disabled={savingPw} className="pg-btn pg-btn-primary text-xs">
                {savingPw ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

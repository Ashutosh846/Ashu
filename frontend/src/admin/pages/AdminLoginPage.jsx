import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Lock, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export const AdminLoginPage = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    navigate('/admin', { replace: true });
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(form);
      toast.success('Welcome back!');
      navigate('/admin', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid login credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFD23F] pg-grid-pattern flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-5">
        <Link to="/" className="pg-btn pg-btn-surface text-xs">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </Link>

        <div className="bg-[#FFFFFF] border-[3px] border-[#14213D] rounded-[17.6px] shadow-[8px_8px_0_#FF5A1F] p-7 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-[11.2px] bg-[#FFD23F] border-2 border-[#14213D] shadow-[2px_2px_0_#14213D] flex items-center justify-center">
              <Lock className="w-6 h-6 text-[#14213D]" />
            </div>
            <div>
              <h1 className="pg-display-small text-3xl text-[#14213D]">ADMIN SIGN IN</h1>
              <p className="text-xs font-semibold text-[#4A5370]">
                Secure Portfolio Content Management
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-extrabold text-[#14213D] mb-1">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                className="pg-input"
                placeholder="admin@example.com"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-extrabold text-[#14213D] mb-1">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                className="pg-input"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="pg-btn pg-btn-primary w-full py-3"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In to Dashboard</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

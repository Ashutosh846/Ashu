import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export const ProtectedAdminRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFD23F] flex items-center justify-center p-6">
        <div className="pg-card p-8 text-center space-y-3">
          <div className="w-10 h-10 mx-auto rounded-full border-4 border-[#14213D] border-t-transparent animate-spin" />
          <p className="font-bold text-[#14213D]">Verifying admin session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

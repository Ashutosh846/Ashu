import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const NotFoundPage = () => (
  <div className="min-h-[70vh] bg-[#FFD23F] flex items-center justify-center p-6">
    <div className="pg-card max-w-lg w-full p-8 sm:p-10 text-center space-y-5">
      <p className="font-display text-7xl text-[#14213D]">404</p>
      <h1 className="pg-display-small text-[#14213D]">PAGE NOT FOUND</h1>
      <p className="text-sm md:text-base text-[#4A5370]">
        The route you requested does not exist or has been moved.
      </p>
      <Link to="/" className="pg-btn pg-btn-primary">
        <ArrowLeft className="w-4 h-4" />
        <span>Return Home</span>
      </Link>
    </div>
  </div>
);

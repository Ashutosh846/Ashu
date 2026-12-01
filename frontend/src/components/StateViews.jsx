import { RefreshCw, Inbox, AlertCircle } from 'lucide-react';

export const PortfolioSkeleton = () => (
  <div className="min-h-screen bg-[#FFD23F] py-10">
    <div className="pg-container space-y-12">
      <div className="flex items-center justify-between">
        <div className="pg-skeleton h-11 w-32" />
        <div className="hidden md:flex gap-4">
          <div className="pg-skeleton h-9 w-20" />
          <div className="pg-skeleton h-9 w-20" />
          <div className="pg-skeleton h-9 w-20" />
          <div className="pg-skeleton h-9 w-28" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-8">
        <div className="lg:col-span-7 space-y-5">
          <div className="pg-skeleton h-8 w-36" />
          <div className="pg-skeleton h-24 w-full max-w-xl" />
          <div className="pg-skeleton h-10 w-72" />
          <div className="pg-skeleton h-20 w-full max-w-lg" />
          <div className="flex gap-4">
            <div className="pg-skeleton h-12 w-44" />
            <div className="pg-skeleton h-12 w-44" />
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="pg-skeleton h-[380px] w-full rounded-[17.6px]" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
        <div className="pg-skeleton h-52 rounded-[14.4px]" />
        <div className="pg-skeleton h-52 rounded-[14.4px]" />
        <div className="pg-skeleton h-52 rounded-[14.4px]" />
      </div>
    </div>
  </div>
);

export const EmptyState = ({ title = 'Nothing published yet', description = '', action = null }) => (
  <div className="pg-card p-8 md:p-10 text-center flex flex-col items-center justify-center gap-3">
    <div className="w-12 h-12 rounded-[11.2px] bg-[#FFD23F] border-2 border-[#14213D] flex items-center justify-center shadow-[2px_2px_0_#14213D]">
      <Inbox className="w-6 h-6 text-[#14213D]" />
    </div>
    <h3 className="pg-card-heading text-[#14213D]">{title}</h3>
    {description && <p className="text-sm text-[#4A5370] max-w-md">{description}</p>}
    {action}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="min-h-[60vh] flex items-center justify-center p-6">
    <div className="pg-card max-w-lg w-full p-8 text-center space-y-4">
      <div className="w-14 h-14 mx-auto rounded-[11.2px] bg-[#FEE2E2] border-2 border-[#14213D] flex items-center justify-center text-[#B91C1C] shadow-[2px_2px_0_#14213D]">
        <AlertCircle className="w-7 h-7" />
      </div>
      <h2 className="pg-display-small text-[#14213D]">CONNECTION ISSUE</h2>
      <p className="text-sm md:text-base text-[#4A5370]">
        {message || 'Could not retrieve portfolio content from the backend server.'}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="pg-btn pg-btn-primary">
          <RefreshCw className="w-4 h-4" />
          Retry Connection
        </button>
      )}
    </div>
  </div>
);

import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-[#64748B]">
      <Loader2 className="w-8 h-8 text-[#2563EB] animate-spin" aria-hidden="true" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-[60dvh] flex items-center justify-center bg-[#F8FAFC]">
        {content}
      </div>
    );
  }

  return content;
};

export default LoadingSpinner;

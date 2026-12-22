import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-[#64748B]">
      <Loader2 className="w-7 h-7 text-[#4F46E5] animate-spin" aria-hidden="true" />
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

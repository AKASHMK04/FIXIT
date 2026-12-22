import { CheckCircle2, ShieldCheck } from 'lucide-react';
import Navbar from '../layout/Navbar';

const AuthShell = ({
  badge,
  title,
  subtitle,
  highlights = [],
  imageSrc = '/hero-service.jpg',
  imageAlt = 'Trusted FixIt home service professional inspecting a modern kitchen fixture',
  children,
}) => {
  return (
    <div className="min-h-dvh flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main id="main-content" className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
        <div className="w-full max-w-5xl bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Visual Panel with Meaningful Image + Texts */}
          <aside className="lg:col-span-5 bg-[#F8FAFC] border-b lg:border-b-0 lg:border-r border-[#E2E8F0] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
                <img
                  src={imageSrc}
                  alt={imageAlt}
                  onError={(e) => {
                    if (!e.currentTarget.dataset.fallback) {
                      e.currentTarget.dataset.fallback = '1';
                      e.currentTarget.src = '/hero-service.jpg';
                    }
                  }}
                  className="w-full h-52 sm:h-60 lg:h-64 object-cover block"
                />
              </div>

              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md bg-[#EEF2FF] border border-[#E0E7FF] text-[#4F46E5] mb-3">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  {badge}
                </span>

                <h2 className="text-xl sm:text-2xl font-semibold text-[#0F172A] leading-snug mb-2">
                  {title}
                </h2>
                <p className="text-sm text-[#475569] leading-relaxed">{subtitle}</p>
              </div>
            </div>

            {highlights.length > 0 && (
              <ul className="space-y-2.5 border-t border-[#E2E8F0] pt-5">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#475569]">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          {/* Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-white">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AuthShell;

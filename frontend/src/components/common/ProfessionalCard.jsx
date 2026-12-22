import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Heart, CheckCircle2 } from 'lucide-react';
import StarRating from './StarRating';
import { formatCurrency, getInitials } from '../../utils/formatters';
import { getMediaUrl } from '../../services/api';

const ProfessionalCard = ({
  professional,
  onBookNow,
  isSaved = false,
  onToggleSave,
  showSaveButton = false,
}) => {
  const user = professional.userId || {};
  const imageUrl = getMediaUrl(user.profileImage);

  return (
    <article className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={user.name || 'Professional'}
                className="w-13 h-13 rounded-full object-cover border border-[#E2E8F0] shrink-0"
              />
            ) : (
              <div className="w-13 h-13 rounded-full bg-blue-50 text-[#2563EB] font-bold text-base flex items-center justify-center border border-blue-100 shrink-0">
                {getInitials(user.name)}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-base font-semibold text-[#0F172A] truncate">
                  {user.name || 'Verified Professional'}
                </h3>
                {professional.verificationStatus === 'Approved' && (
                  <CheckCircle2
                    className="w-4 h-4 text-[#2563EB] shrink-0"
                    aria-label="Verified professional"
                  />
                )}
              </div>
              <p className="text-xs font-medium text-[#2563EB]">{professional.category}</p>
            </div>
          </div>

          {showSaveButton && (
            <button
              type="button"
              onClick={() => onToggleSave?.(professional._id)}
              aria-label={isSaved ? 'Remove from saved professionals' : 'Save professional'}
              aria-pressed={isSaved}
              className="p-2 rounded-lg border border-[#E2E8F0] hover:bg-slate-50 text-[#64748B] shrink-0"
            >
              <Heart
                className={`w-4 h-4 ${isSaved ? 'fill-[#DC2626] text-[#DC2626]' : ''}`}
              />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 border-y border-[#E2E8F0] mb-3">
          <StarRating
            rating={professional.averageRating}
            totalReviews={professional.totalReviews}
          />
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              professional.isAvailable
                ? 'bg-emerald-50 text-[#16A34A]'
                : 'bg-slate-100 text-[#64748B]'
            }`}
          >
            {professional.isAvailable ? 'Available' : 'Unavailable'}
          </span>
        </div>

        <div className="space-y-1.5 text-sm text-[#64748B]">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <span>{professional.experience} yrs experience</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <span className="truncate">{professional.city}</span>
          </div>
        </div>
      </div>

      <div className="pt-2 flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-[#64748B]">Starting from</span>
          <span className="text-base font-bold text-[#0F172A]">
            {professional.startingPrice ? formatCurrency(professional.startingPrice) : 'On request'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            to={`/professionals/${professional._id}`}
            className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#0F172A] hover:bg-slate-50 transition-colors min-h-[42px]"
          >
            View Details
          </Link>
          {onBookNow ? (
            <button
              type="button"
              onClick={() => onBookNow(professional)}
              disabled={!professional.isAvailable || !professional.services?.length}
              className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-medium transition-colors min-h-[42px] disabled:opacity-50"
            >
              Book Now
            </button>
          ) : (
            <Link
              to={`/professionals/${professional._id}`}
              className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-medium transition-colors min-h-[42px]"
            >
              Book Now
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProfessionalCard;

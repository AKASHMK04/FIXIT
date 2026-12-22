import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Heart, BadgeCheck } from 'lucide-react';
import StarRating from './StarRating';
import { formatCurrency, getInitials } from '../../utils/formatters';
import { getMediaUrl } from '../../services/api';

const ProfessionalCard = ({
  professional,
  onBookNow,
  isSaved = false,
  onToggleSave,
  showSaveButton = false,
  layout = 'grid', // 'grid' | 'horizontal'
}) => {
  const user = professional.userId || {};
  const imageUrl = getMediaUrl(user.profileImage);

  if (layout === 'horizontal') {
    return (
      <article className="card-minimal card-minimal-hover p-5 sm:p-6 flex flex-col md:flex-row items-start justify-between gap-5">
        <div className="flex flex-col sm:flex-row items-start gap-4 flex-1 min-w-0">
          <div className="flex flex-col items-center gap-2 shrink-0">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={user.name || 'Professional'}
                className="w-16 h-16 rounded-xl object-cover border border-[#E2E8F0]"
              />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-[#EEF2FF] text-[#4F46E5] font-semibold text-lg flex items-center justify-center border border-[#E0E7FF]">
                {getInitials(user.name)}
              </div>
            )}
            <Link
              to={`/professionals/${professional._id}`}
              className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA] hover:underline whitespace-nowrap"
            >
              View profile
            </Link>
          </div>

          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-semibold text-[#0F172A]">
                {user.name || 'Verified Professional'}
              </h3>
              {professional.verificationStatus === 'Approved' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[#16A34A] text-xs font-medium">
                  <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Verified
                </span>
              )}
              {showSaveButton && (
                <button
                  type="button"
                  onClick={() => onToggleSave?.(professional._id)}
                  aria-label={isSaved ? 'Remove from saved professionals' : 'Save professional'}
                  aria-pressed={isSaved}
                  className="ml-auto p-2 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#64748B]"
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <StarRating rating={professional.averageRating} totalReviews={professional.totalReviews} />
              <span className="text-xs font-medium text-[#4F46E5] bg-[#EEF2FF] px-2 py-0.5 rounded-md">
                {professional.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[#475569] tabular-nums">
                <Briefcase className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                {professional.experience} yrs exp
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[#475569]">
                <MapPin className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                {professional.city}
              </span>
            </div>

            {professional.bio && (
              <p className="text-sm text-[#475569] line-clamp-2 leading-relaxed">{professional.bio}</p>
            )}

            {professional.services?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {professional.services.slice(0, 3).map((s) => (
                  <span
                    key={s._id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A]"
                  >
                    <span>{s.name}</span>
                    <span className="font-semibold text-[#4F46E5] tabular-nums">
                      {formatCurrency(s.price)}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="w-full md:w-48 shrink-0 flex flex-row md:flex-col items-center md:items-end justify-between gap-3 pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-[#E2E8F0] md:pl-5">
          <div className="md:text-right">
            <span className="text-xs text-[#64748B] block">Estimated from</span>
            <span className="text-xl font-semibold text-[#0F172A] tabular-nums">
              {professional.startingPrice ? formatCurrency(professional.startingPrice) : 'On request'}
            </span>
          </div>

          <div className="w-auto md:w-full">
            {onBookNow ? (
              <button
                type="button"
                onClick={() => onBookNow(professional)}
                disabled={!professional.isAvailable || !professional.services?.length}
                className="btn-primary w-full"
              >
                Book Now
              </button>
            ) : (
              <Link
                to={`/professionals/${professional._id}`}
                className="btn-primary w-full"
              >
                Book Now
              </Link>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="card-minimal card-minimal-hover overflow-hidden flex flex-col justify-between">
      <div>
        {/* Profile Card Header */}
        <div className="bg-[#F8FAFC] border-b border-[#E2E8F0] p-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={user.name || 'Professional'}
                className="w-12 h-12 rounded-xl object-cover border border-[#E2E8F0] bg-white shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-[#EEF2FF] text-[#4F46E5] font-semibold text-sm flex items-center justify-center border border-[#E0E7FF] shrink-0">
                {getInitials(user.name)}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-[15px] font-semibold text-[#0F172A] truncate">
                  {user.name || 'Verified Professional'}
                </h3>
                {professional.verificationStatus === 'Approved' && (
                  <BadgeCheck className="w-4 h-4 text-[#4F46E5] shrink-0" aria-label="Verified" />
                )}
              </div>
              <span className="inline-block mt-0.5 text-xs font-medium text-[#4F46E5] bg-white border border-[#E0E7FF] px-2 py-0.5 rounded-md">
                {professional.category}
              </span>
            </div>
          </div>

          {showSaveButton && (
            <button
              type="button"
              onClick={() => onToggleSave?.(professional._id)}
              aria-label={isSaved ? 'Remove from saved professionals' : 'Save professional'}
              aria-pressed={isSaved}
              className="p-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] text-[#64748B] shrink-0"
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} />
            </button>
          )}
        </div>

        {/* Profile Body */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <StarRating
              rating={professional.averageRating}
              totalReviews={professional.totalReviews}
            />
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full ${
                professional.isAvailable
                  ? 'bg-emerald-50 text-[#16A34A]'
                  : 'bg-[#F1F5F9] text-[#64748B]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  professional.isAvailable ? 'bg-[#16A34A]' : 'bg-[#64748B]'
                }`}
                aria-hidden="true"
              />
              {professional.isAvailable ? 'Available' : 'Busy'}
            </span>
          </div>

          <div className="space-y-1.5 text-xs sm:text-sm text-[#475569]">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
              <span className="tabular-nums">{professional.experience} yrs experience</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
              <span className="truncate">{professional.city}</span>
            </div>
          </div>

          {professional.skills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {professional.skills.slice(0, 2).map((skill) => (
                <span
                  key={skill}
                  className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F1F5F9] text-[#475569] truncate max-w-[135px]"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Profile Card Footer */}
      <div className="px-4 pb-4 pt-3 border-t border-[#E2E8F0] flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-[#64748B]">Estimated from</span>
          <span className="text-base font-semibold text-[#0F172A] tabular-nums">
            {professional.startingPrice ? formatCurrency(professional.startingPrice) : 'On request'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            to={`/professionals/${professional._id}`}
            className="btn-secondary px-3 text-xs sm:text-sm"
          >
            View Profile
          </Link>
          {onBookNow ? (
            <button
              type="button"
              onClick={() => onBookNow(professional)}
              disabled={!professional.isAvailable || !professional.services?.length}
              className="btn-primary px-3 text-xs sm:text-sm"
            >
              Book Now
            </button>
          ) : (
            <Link
              to={`/professionals/${professional._id}`}
              className="btn-primary px-3 text-xs sm:text-sm"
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

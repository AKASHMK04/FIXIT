import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import StarRating from '../common/StarRating';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ReviewModal = ({ open, onClose, booking, onSuccess }) => {
  const dialogRef = useRef(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setRating(5);
      setComment('');
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim() || comment.trim().length < 5) {
      toast.error('Please write at least 5 characters in your review');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/reviews', {
        bookingId: booking._id,
        rating,
        comment: comment.trim(),
      });
      toast.success(data.message || 'Review submitted!');
      onSuccess?.(data.review);
      onClose?.();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="review-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose?.();
      }}
      closedby="any"
    >
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xl max-w-md mx-auto overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <h1 id="review-modal-title" className="text-lg font-bold text-[#0F172A]">
            Rate &amp; Review Service
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review dialog"
            className="p-2 rounded-lg text-[#64748B] hover:bg-slate-200/60"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="text-sm text-[#64748B]">
            Service: <strong className="text-[#0F172A]">{booking?.serviceId?.name}</strong>
            <br />
            Professional: <strong className="text-[#0F172A]">{booking?.professionalId?.userId?.name}</strong>
          </div>

          <div>
            <span className="block text-sm font-medium text-[#0F172A] mb-1.5">Your Rating</span>
            <StarRating rating={rating} size={26} interactive onChange={setRating} />
          </div>

          <div>
            <label htmlFor="review-comment" className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Your Experience <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              id="review-comment"
              rows={4}
              autoFocus
              required
              minLength={5}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share feedback on punctuality, quality of work, and professionalism..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#0F172A] min-h-[44px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold min-h-[44px] disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
};

export default ReviewModal;

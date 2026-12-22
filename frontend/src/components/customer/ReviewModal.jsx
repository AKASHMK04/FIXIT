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
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-lg max-w-md mx-auto overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <h1 id="review-modal-title" className="text-lg font-semibold text-[#0F172A]">
            Rate &amp; Review Service
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review dialog"
            className="p-2 rounded-lg text-[#64748B] hover:bg-[#F1F5F9]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="text-sm text-[#475569] space-y-1">
            <p>Service: <strong className="text-[#0F172A]">{booking?.serviceId?.name}</strong></p>
            <p>Professional: <strong className="text-[#0F172A]">{booking?.professionalId?.userId?.name}</strong></p>
          </div>

          <div>
            <span className="block text-[13px] font-medium text-[#0F172A] mb-1.5">Your Rating</span>
            <StarRating rating={rating} size={26} interactive onChange={setRating} />
          </div>

          <div>
            <label htmlFor="review-comment" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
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
              className="input-field min-h-[104px]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
};

export default ReviewModal;

import { useEffect, useRef, useState } from 'react';
import { X, KeyRound, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const CompleteJobModal = ({ open, onClose, booking, onSuccess }) => {
  const dialogRef = useRef(null);
  const [otp, setOtp] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setOtp('');
      setErrorMsg('');
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleOtpChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(digitsOnly);
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setErrorMsg('Please enter the 6-digit numeric OTP from the customer.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const { data } = await api.patch(`/bookings/${booking._id}/status`, {
        status: 'Completed',
        otp,
      });
      toast.success(data.message || 'Job verified and marked Completed!');
      onSuccess?.(data.booking);
      onClose?.();
    } catch (err) {
      const msg = err.friendlyMessage || 'Invalid completion OTP';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="complete-otp-title"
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
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#4F46E5]" aria-hidden="true" />
            <h1 id="complete-otp-title" className="text-lg font-semibold text-[#0F172A]">
              Verify Completion OTP
            </h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close OTP verification modal"
            className="p-2 rounded-lg text-[#64748B] hover:bg-[#F1F5F9]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-sm space-y-1">
            <p className="font-mono text-xs font-medium text-[#64748B]">
              {booking?.bookingCode}
            </p>
            <p className="font-semibold text-[#0F172A]">{booking?.serviceId?.name}</p>
            <p className="text-xs text-[#475569]">
              Ask <strong>{booking?.customerId?.name}</strong> for their 6-digit completion OTP to finish this job.
            </p>
          </div>

          {errorMsg && (
            <div
              id="otp-error"
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-[#DC2626]"
            >
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="completion-otp-input" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
              6-Digit Completion OTP <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="completion-otp-input"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              required
              autoFocus
              aria-invalid={Boolean(errorMsg)}
              aria-describedby={errorMsg ? 'otp-error' : 'otp-hint'}
              value={otp}
              onChange={handleOtpChange}
              placeholder="Enter 6-digit code"
              className="input-field text-center font-mono text-xl font-semibold tracking-[0.35em] min-h-[50px]"
            />
            <span id="otp-hint" className="block text-xs text-[#64748B] mt-1.5">
              6 numeric digits shown on the customer&apos;s booking card.
            </span>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={submitting} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || otp.length !== 6}
              className="btn-primary"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {submitting ? 'Verifying...' : 'Verify & Complete'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
};

export default CompleteJobModal;

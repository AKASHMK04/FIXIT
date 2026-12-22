import { useEffect, useRef, useState } from 'react';
import { X, Calendar, Clock, MapPin, FileText, Upload, IndianRupee } from 'lucide-react';
import api from '../../services/api';
import { generateTimeSlots } from '../../utils/constants';
import { formatCurrency, getTodayDateInput } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const BookingModal = ({
  open,
  onClose,
  professional,
  services = [],
  initialServiceId = '',
  bookedSlots = [],
  onSuccess,
}) => {
  const dialogRef = useRef(null);
  const { user } = useAuth();

  const defaultAddr =
    user?.addresses?.find((a) => a.isDefault)?.fullAddress ||
    user?.addresses?.[0]?.fullAddress ||
    '';

  const [serviceId, setServiceId] = useState(initialServiceId || services[0]?._id || '');
  const [bookingDate, setBookingDate] = useState(getTodayDateInput());
  const [timeSlot, setTimeSlot] = useState('');
  const [address, setAddress] = useState(defaultAddr);
  const [problemDescription, setProblemDescription] = useState('');
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const availableSlots = generateTimeSlots(
    professional?.availability?.startTime || '09:00',
    professional?.availability?.endTime || '18:00'
  );

  useEffect(() => {
    setServiceId(initialServiceId || services[0]?._id || '');
  }, [initialServiceId, services, open]);

  useEffect(() => {
    if (defaultAddr && !address) {
      setAddress(defaultAddr);
    }
  }, [defaultAddr, address]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const selectedService = services.find((s) => s._id === serviceId) || services[0];

  const isSlotTaken = (slot) => {
    return bookedSlots.some((b) => b.date === bookingDate && b.timeSlot === slot);
  };

  useEffect(() => {
    if (open && availableSlots.length > 0) {
      const firstFree = availableSlots.find((s) => !isSlotTaken(s)) || '';
      setTimeSlot(firstFree);
    }
  }, [open, bookingDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!serviceId) {
      toast.error('Please select a service');
      return;
    }
    if (!bookingDate || !timeSlot || !address.trim() || !problemDescription.trim()) {
      toast.error('Please complete all required booking fields');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('serviceId', serviceId);
      formData.append('bookingDate', bookingDate);
      formData.append('timeSlot', timeSlot);
      formData.append('address', address.trim());
      formData.append('problemDescription', problemDescription.trim());
      for (const f of files) {
        formData.append('attachments', f);
      }

      const { data } = await api.post('/bookings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success(data.message || 'Booking request created!');
      setProblemDescription('');
      setFiles([]);
      onSuccess?.(data.booking);
      onClose?.();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not create booking');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      onClose?.();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="booking-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
      onClick={handleBackdropClick}
      closedby="any"
    >
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xl overflow-hidden max-w-xl mx-auto">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <div>
            <h1 id="booking-modal-title" className="text-lg font-bold text-[#0F172A]">
              Book Service Appointment
            </h1>
            <p className="text-xs text-[#64748B]">
              With {professional?.userId?.name || 'Professional'} &middot; {professional?.category}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking form"
            className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75dvh] overflow-y-auto">
          <div>
            <label htmlFor="booking-service" className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Select Service <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="booking-service"
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              required
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#0F172A] min-h-[44px]"
            >
              {services.map((svc) => (
                <option key={svc._id} value={svc._id}>
                  {svc.name} ({formatCurrency(svc.price)} &middot; {svc.duration})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="booking-date" className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] mb-1.5">
                <Calendar className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                Appointment Date <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="booking-date"
                type="date"
                min={getTodayDateInput()}
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] min-h-[44px]"
              />
              {professional?.availability?.days?.length > 0 && (
                <p className="text-[11px] text-[#64748B] mt-1">
                  Works: {professional.availability.days.join(', ')}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="booking-slot" className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] mb-1.5">
                <Clock className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                Preferred Time <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="booking-slot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#0F172A] min-h-[44px]"
              >
                <option value="">Select time slot</option>
                {availableSlots.map((slot) => {
                  const taken = isSlotTaken(slot);
                  return (
                    <option key={slot} value={slot} disabled={taken}>
                      {slot} {taken ? '(Booked)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="booking-address" className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] mb-1.5">
              <MapPin className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              Service Address <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              id="booking-address"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              autoComplete="street-address"
              placeholder="House/Flat no., Building, Street, Locality, City"
              required
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A]"
            />
          </div>

          <div>
            <label htmlFor="booking-desc" className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] mb-1.5">
              <FileText className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              Description of the Problem <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              id="booking-desc"
              rows={3}
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              placeholder="Describe the issue clearly so the professional arrives prepared..."
              required
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A]"
            />
          </div>

          <div>
            <label htmlFor="booking-attachment" className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] mb-1.5">
              <Upload className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              Optional Photo Attachment (max 3 images)
            </label>
            <input
              id="booking-attachment"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 3))}
              className="w-full text-sm text-[#64748B] file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border file:border-[#E2E8F0] file:text-xs file:font-semibold file:bg-slate-50 file:text-[#0F172A] hover:file:bg-slate-100"
            />
          </div>

          <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#1E40AF]">Estimated Service Price</p>
              <p className="text-[11px] text-[#64748B]">No online payment required now</p>
            </div>
            <div className="flex items-center gap-1 text-xl font-bold text-[#1E40AF]">
              <IndianRupee className="w-5 h-5" aria-hidden="true" />
              <span>{selectedService ? selectedService.price.toLocaleString('en-IN') : '—'}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#0F172A] hover:bg-slate-50 min-h-[44px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold min-h-[44px] disabled:opacity-60"
            >
              {submitting ? 'Confirming Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
};

export default BookingModal;

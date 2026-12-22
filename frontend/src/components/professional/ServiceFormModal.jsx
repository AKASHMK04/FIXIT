import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_NAMES } from '../../utils/constants';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ServiceFormModal = ({ open, onClose, initialService = null, defaultCategory = 'Plumbing', onSuccess }) => {
  const dialogRef = useRef(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('60 mins');
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialService) {
      setName(initialService.name || '');
      setCategory(initialService.category || defaultCategory);
      setDescription(initialService.description || '');
      setPrice(String(initialService.price ?? ''));
      setDuration(initialService.duration || '60 mins');
      setIsActive(initialService.isActive ?? true);
    } else {
      setName('');
      setCategory(defaultCategory || 'Plumbing');
      setDescription('');
      setPrice('');
      setDuration('60 mins');
      setIsActive(true);
    }
    setImageFile(null);
  }, [initialService, defaultCategory, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || !price) {
      toast.error('Please fill all required service details');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('category', category);
      formData.append('description', description.trim());
      formData.append('price', price);
      formData.append('duration', duration.trim() || '60 mins');
      formData.append('isActive', String(isActive));
      if (imageFile) {
        formData.append('image', imageFile);
      }

      if (initialService) {
        const { data } = await api.put(`/services/${initialService._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(data.message || 'Service updated');
        onSuccess?.(data.service, 'update');
      } else {
        const { data } = await api.post('/services', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(data.message || 'Service created');
        onSuccess?.(data.service, 'create');
      }
      onClose?.();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not save service');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="service-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose?.();
      }}
      closedby="any"
    >
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-lg max-w-lg mx-auto overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <h1 id="service-modal-title" className="text-lg font-semibold text-[#0F172A]">
            {initialService ? 'Edit Service' : 'Add New Service'}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service form"
            className="p-2 rounded-lg text-[#64748B] hover:bg-[#F1F5F9]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75dvh] overflow-y-auto">
          <div>
            <label htmlFor="svc-name" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
              Service Name <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="svc-name"
              type="text"
              autoFocus
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Split AC Foam-Jet Deep Service"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="svc-cat" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
                Category <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="svc-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-field"
              >
                {CATEGORY_NAMES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="svc-price" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
                Estimated Price (INR) <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="svc-price"
                type="number"
                min={50}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="499"
                className="input-field tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="svc-duration" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
                Estimated Duration <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="svc-duration"
                type="text"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 60 mins"
                className="input-field"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-[#4F46E5] rounded"
                />
                <span className="text-sm font-medium text-[#0F172A]">Active &amp; Bookable</span>
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="svc-desc" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
              Description <span className="text-[#DC2626]">*</span>
            </label>
            <textarea
              id="svc-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what is included in this service..."
              className="input-field min-h-[92px]"
            />
          </div>

          <div>
            <label htmlFor="svc-img" className="block text-[13px] font-medium text-[#0F172A] mb-1.5">
              Service Image (optional)
            </label>
            <input
              id="svc-img"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-[#64748B] file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border file:border-[#E2E8F0] file:text-xs file:font-medium file:bg-[#F8FAFC] file:text-[#0F172A]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : initialService ? 'Update Service' : 'Create Service'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
};

export default ServiceFormModal;

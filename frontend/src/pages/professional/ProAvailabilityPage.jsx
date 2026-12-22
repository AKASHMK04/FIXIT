import { useEffect, useState } from 'react';
import { Clock, Calendar } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { WORKING_DAYS } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ProAvailabilityPage = () => {
  const { updateUserState, user } = useAuth();
  const [days, setDays] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [isAvailable, setIsAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.get('/professionals/profile/me');
        const p = data.profile;
        if (p) {
          setDays(p.availability?.days || []);
          setStartTime(p.availability?.startTime || '09:00');
          setEndTime(p.availability?.endTime || '18:00');
          setIsAvailable(p.isAvailable ?? true);
        }
      } catch (err) {
        toast.error(err.friendlyMessage || 'Could not load availability');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const toggleDay = (day) => {
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (days.length === 0) {
      toast.error('Please select at least one working day');
      return;
    }
    if (startTime >= endTime) {
      toast.error('End time must be after start time');
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put('/professionals/availability', {
        days,
        startTime,
        endTime,
        isAvailable,
      });
      updateUserState(user, data.profile);
      toast.success(data.message || 'Availability updated');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to update availability');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Availability Management"
      subtitle="Control when you appear in search results and which days/hours customers can book."
    >
      {loading ? (
        <LoadingSpinner label="Loading availability settings..." />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="max-w-2xl card-minimal p-6 sm:p-7 space-y-6"
        >
          <div className="flex items-center justify-between p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">Accepting New Bookings</h2>
              <p className="text-xs text-[#475569]">
                Turn off if you are on leave or temporarily fully booked.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="w-5 h-5 accent-[#4F46E5]"
              />
              <span className="text-sm font-semibold text-[#0F172A]">
                {isAvailable ? 'Available' : 'Unavailable'}
              </span>
            </label>
          </div>

          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A] mb-3">
              <Calendar className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
              Available Working Days
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {WORKING_DAYS.map((day) => {
                const selected = days.includes(day);
                return (
                  <label
                    key={day}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4338CA]'
                        : 'bg-white border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleDay(day)}
                      className="accent-[#4F46E5]"
                    />
                    <span>{day}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F172A] mb-3">
              <Clock className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
              Working Hours
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="avail-start" className="block text-xs font-medium text-[#475569] mb-1">
                  Start Time
                </label>
                <input
                  id="avail-start"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label htmlFor="avail-end" className="block text-xs font-medium text-[#475569] mb-1">
                  End Time
                </label>
                <input
                  id="avail-end"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold min-h-[44px] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Availability'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
};

export default ProAvailabilityPage;

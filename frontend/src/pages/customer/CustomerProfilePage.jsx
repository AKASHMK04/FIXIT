import { useState } from 'react';
import { Plus, Trash2, MapPin, Upload } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/formatters';
import api, { getMediaUrl } from '../../services/api';
import toast from 'react-hot-toast';

const CustomerProfilePage = () => {
  const { user, updateUserState } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [profileFile, setProfileFile] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    fullAddress: '',
    city: '',
    pincode: '',
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleAddAddress = () => {
    if (!newAddress.fullAddress.trim()) {
      toast.error('Please enter the street / flat address');
      return;
    }
    const updated = [
      ...addresses,
      {
        ...newAddress,
        isDefault: addresses.length === 0,
      },
    ];
    setAddresses(updated);
    setNewAddress({ label: 'Home', fullAddress: '', city: '', pincode: '' });
  };

  const handleRemoveAddress = (idx) => {
    setAddresses((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('phone', phone.trim());
      formData.append('addresses', JSON.stringify(addresses));
      if (profileFile) {
        formData.append('profileImage', profileFile);
      }

      const { data } = await api.put('/customers/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUserState(data.user);
      setProfileFile(null);
      toast.success(data.message || 'Profile updated');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 6) {
      toast.error('Enter current password and a new password (min 6 chars)');
      return;
    }
    setSavingPassword(true);
    try {
      const { data } = await api.put('/customers/profile', {
        currentPassword,
        newPassword,
      });
      updateUserState(data.user);
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Password updated successfully');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update password');
    } finally {
      setSavingPassword(false);
    }
  };

  const avatarUrl = getMediaUrl(user?.profileImage);

  return (
    <DashboardLayout
      title="My Profile"
      subtitle="Manage your personal details, saved addresses, and account password."
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-[#E2E8F0]">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={user?.name}
                className="w-18 h-18 rounded-full object-cover border border-[#E2E8F0]"
              />
            ) : (
              <div className="w-18 h-18 rounded-full bg-blue-50 text-[#2563EB] font-bold text-xl flex items-center justify-center">
                {getInitials(user?.name)}
              </div>
            )}
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">{user?.name}</h2>
              <p className="text-xs text-[#64748B] mb-2">{user?.email}</p>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                Change Photo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => setProfileFile(e.target.files?.[0] || null)}
                  className="visually-hidden"
                />
              </label>
              {profileFile && (
                <span className="ml-2 text-xs text-[#2563EB]">{profileFile.name}</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cust-prof-name" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Full Name
              </label>
              <input
                id="cust-prof-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="cust-prof-phone" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Phone Number
              </label>
              <input
                id="cust-prof-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
              />
            </div>
          </div>

          {/* Saved Addresses */}
          <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
            <h3 className="text-sm font-bold text-[#0F172A]">Saved Addresses</h3>

            {addresses.length > 0 && (
              <div className="space-y-2">
                {addresses.map((addr, idx) => (
                  <div
                    key={addr._id || idx}
                    className="flex items-start justify-between gap-3 p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                  >
                    <div className="flex items-start gap-2.5 text-sm">
                      <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <span className="text-xs font-bold text-[#0F172A] uppercase">
                          {addr.label || 'Address'}
                        </span>
                        <p className="text-sm text-[#0F172A]">{addr.fullAddress}</p>
                        {(addr.city || addr.pincode) && (
                          <p className="text-xs text-[#64748B]">
                            {[addr.city, addr.pincode].filter(Boolean).join(' - ')}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAddress(idx)}
                      aria-label="Remove address"
                      className="p-1.5 rounded text-[#DC2626] hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="p-4 rounded-xl border border-dashed border-[#E2E8F0] space-y-3 bg-[#F8FAFC]/50">
              <p className="text-xs font-semibold text-[#64748B]">Add New Address</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  placeholder="Label (Home, Office)"
                  value={newAddress.label}
                  onChange={(e) => setNewAddress((p) => ({ ...p, label: e.target.value }))}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm"
                />
                <input
                  type="text"
                  placeholder="City"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm"
                />
                <input
                  type="text"
                  placeholder="Pincode"
                  value={newAddress.pincode}
                  onChange={(e) => setNewAddress((p) => ({ ...p, pincode: e.target.value }))}
                  className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Flat / House No., Building, Street, Locality"
                  value={newAddress.fullAddress}
                  onChange={(e) => setNewAddress((p) => ({ ...p, fullAddress: e.target.value }))}
                  className="flex-1 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddAddress}
                  className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-lg border border-[#2563EB] text-[#2563EB] hover:bg-blue-50 text-xs font-semibold"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold min-h-[44px] disabled:opacity-60"
            >
              {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handlePasswordChange}
          className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4 h-fit"
        >
          <h2 className="text-base font-bold text-[#0F172A]">Change Password</h2>
          <div>
            <label htmlFor="cust-curr-pwd" className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Current Password
            </label>
            <input
              id="cust-curr-pwd"
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
            />
          </div>
          <div>
            <label htmlFor="cust-new-pwd" className="block text-sm font-medium text-[#0F172A] mb-1.5">
              New Password
            </label>
            <input
              id="cust-new-pwd"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
            />
          </div>
          <button
            type="submit"
            disabled={savingPassword}
            className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold min-h-[44px] disabled:opacity-60"
          >
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default CustomerProfilePage;

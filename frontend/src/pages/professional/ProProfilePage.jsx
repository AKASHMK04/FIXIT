import { useEffect, useState } from 'react';
import { Upload, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { CATEGORY_NAMES } from '../../utils/constants';
import { getInitials } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import api, { getMediaUrl } from '../../services/api';
import toast from 'react-hot-toast';

const ProProfilePage = () => {
  const { user, updateUserState } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState(CATEGORY_NAMES[0]);
  const [experience, setExperience] = useState('0');
  const [city, setCity] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [serviceAreasText, setServiceAreasText] = useState('');
  const [certificationsText, setCertificationsText] = useState('');
  const [bio, setBio] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('Pending');

  const [profileImageFile, setProfileImageFile] = useState(null);
  const [identityDocFile, setIdentityDocFile] = useState(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.get('/professionals/profile/me');
        const p = data.profile;
        if (p) {
          setName(p.userId?.name || user?.name || '');
          setPhone(p.userId?.phone || user?.phone || '');
          setCategory(p.category || CATEGORY_NAMES[0]);
          setExperience(String(p.experience ?? 0));
          setCity(p.city || '');
          setSkillsText((p.skills || []).join(', '));
          setServiceAreasText((p.serviceAreas || []).join(', '));
          setCertificationsText((p.certifications || []).join(', '));
          setBio(p.bio || '');
          setVerificationStatus(p.verificationStatus || 'Pending');
        }
      } catch (err) {
        toast.error(err.friendlyMessage || 'Could not load profile');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('phone', phone.trim());
      formData.append('category', category);
      formData.append('experience', experience);
      formData.append('city', city.trim());
      formData.append('bio', bio.trim());
      formData.append('skills', skillsText);
      formData.append('serviceAreas', serviceAreasText);
      formData.append('certifications', certificationsText);

      if (profileImageFile) formData.append('profileImage', profileImageFile);
      if (identityDocFile) formData.append('identityDocument', identityDocFile);

      const { data } = await api.put('/professionals/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      updateUserState(data.user, data.profile);
      setProfileImageFile(null);
      setIdentityDocFile(null);
      toast.success(data.message || 'Professional profile updated');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  const avatarUrl = getMediaUrl(user?.profileImage);

  return (
    <DashboardLayout
      title="Professional Profile"
      subtitle="Keep your bio, skills, service areas, and certifications complete for customer trust."
    >
      {loading ? (
        <LoadingSpinner label="Loading professional profile..." />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="max-w-4xl bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-4">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name}
                  className="w-18 h-18 rounded-2xl object-cover border border-[#E2E8F0]"
                />
              ) : (
                <div className="w-18 h-18 rounded-2xl bg-blue-50 text-[#2563EB] font-bold text-xl flex items-center justify-center">
                  {getInitials(name)}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-[#0F172A]">{name}</h2>
                  <StatusBadge status={verificationStatus} />
                </div>
                <p className="text-xs text-[#64748B] mb-2">{user?.email}</p>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  Upload Profile Photo
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setProfileImageFile(e.target.files?.[0] || null)}
                    className="visually-hidden"
                  />
                </label>
                {profileImageFile && (
                  <span className="ml-2 text-xs text-[#2563EB]">{profileImageFile.name}</span>
                )}
              </div>
            </div>

            {verificationStatus === 'Approved' && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-[#16A34A] text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Live in Customer Search
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pro-prof-name" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Full Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="pro-prof-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="pro-prof-phone" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Phone Number <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="pro-prof-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="pro-prof-cat" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Primary Category <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="pro-prof-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm min-h-[44px]"
              >
                {CATEGORY_NAMES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pro-prof-exp" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                  Experience (Yrs) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="pro-prof-exp"
                  type="number"
                  min={0}
                  required
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label htmlFor="pro-prof-city" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                  City <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="pro-prof-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="pro-prof-bio" className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Professional Description / Bio
            </label>
            <textarea
              id="pro-prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Summarize your expertise, work ethic, tools, and specialties..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pro-prof-skills" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Skills &amp; Specializations (comma-separated)
              </label>
              <input
                id="pro-prof-skills"
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="Pipe Leak Repair, Bathroom Fitting, Water Tank"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="pro-prof-areas" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Service Areas (comma-separated)
              </label>
              <input
                id="pro-prof-areas"
                type="text"
                value={serviceAreasText}
                onChange={(e) => setServiceAreasText(e.target.value)}
                placeholder="Indiranagar, Koramangala, Whitefield"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pro-prof-certs" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Certifications (optional, comma-separated)
              </label>
              <input
                id="pro-prof-certs"
                type="text"
                value={certificationsText}
                onChange={(e) => setCertificationsText(e.target.value)}
                placeholder="NSDC Certified Technician"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="pro-prof-id" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Identity Document (optional image)
              </label>
              <input
                id="pro-prof-id"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setIdentityDocFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-[#64748B] file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border file:border-[#E2E8F0] file:text-xs file:font-semibold file:bg-slate-50"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E40AF] text-white text-sm font-semibold min-h-[44px] disabled:opacity-60"
            >
              {saving ? 'Saving Profile...' : 'Save Professional Profile'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
};

export default ProProfilePage;

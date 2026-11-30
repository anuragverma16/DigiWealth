import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const EMPTY_PROFILE = {
  firstName: '',
  lastName: '',
  phone: '',
  bio: '',
  location: '',
  website: '',
};

function Profile() {
  const { user, isLoading, isAuthenticated, updateProfile } = useAuth();
  const [formData, setFormData] = useState(EMPTY_PROFILE);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!user) return;
    setFormData({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      phone: user.phone || '',
      bio: user.profile?.bio || '',
      location: user.profile?.location || '',
      website: user.profile?.website || '',
    });
  }, [user]);

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
    setMessage(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage(null);

    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setMessage({ type: 'error', text: 'Enter your first and last name.' });
      return;
    }

    setSaving(true);
    try {
      const result = await updateProfile({
        ...formData,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
      });
      if (!result.success) {
        setMessage({ type: 'error', text: result.message || 'Could not update your profile.' });
        return;
      }
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Could not update your profile.' });
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#001E1A] pt-24 text-white">
        <Loader className="animate-spin text-lime-300" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: '/profile' }} />;
  }

  const fields = [
    { name: 'firstName', label: 'First name', required: true },
    { name: 'lastName', label: 'Last name', required: true },
    { name: 'phone', label: 'Phone number', type: 'tel' },
    { name: 'location', label: 'City / Location' },
    { name: 'website', label: 'Website', type: 'url' },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] px-4 pb-20 pt-32 text-white">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">My Profile</h1>
          <p className="mt-2 text-emerald-100/70">View and update your account details.</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-emerald-700/60 bg-gradient-to-br from-emerald-950 to-slate-950 p-6 shadow-xl md:p-8"
        >
          <div>
            <label htmlFor="profile-email" className="mb-2 block text-sm font-medium text-emerald-200">
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              value={user.email || ''}
              readOnly
              className="w-full rounded-lg border border-emerald-800 bg-slate-900/70 px-4 py-3 text-emerald-100/60"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {fields.map((field) => (
              <div key={field.name}>
                <label htmlFor={`profile-${field.name}`} className="mb-2 block text-sm font-medium text-emerald-200">
                  {field.label}{field.required ? ' *' : ''}
                </label>
                <input
                  id={`profile-${field.name}`}
                  name={field.name}
                  type={field.type || 'text'}
                  required={field.required}
                  value={formData[field.name]}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-emerald-700 bg-emerald-900/40 px-4 py-3 text-white outline-none focus:border-lime-300"
                />
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="profile-bio" className="mb-2 block text-sm font-medium text-emerald-200">
              Bio
            </label>
            <textarea
              id="profile-bio"
              name="bio"
              rows={4}
              maxLength={500}
              value={formData.bio}
              onChange={handleChange}
              className="w-full resize-y rounded-lg border border-emerald-700 bg-emerald-900/40 px-4 py-3 text-white outline-none focus:border-lime-300"
            />
          </div>

          {message && (
            <p
              role="status"
              className={message.type === 'success' ? 'text-sm text-lime-300' : 'text-sm text-red-300'}
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-400 to-lime-300 px-6 py-3 font-semibold text-emerald-950 transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <Loader size={18} className="animate-spin" /> : <Save size={18} />}
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </div>
    </main>
  );
}

export default Profile;

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, LogOut, Mail, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import * as authService from '../services/authService';
import { validateProfileForm } from '../utils/validators';
import { formatDateTime } from '../utils/dateUtils';
import { TASK_LIMITS } from '../utils/constants';
import Button from '../components/common/Button';

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    bio: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });

  const [profileErrors, setProfileErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
    if (profileErrors[name]) {
      setProfileErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    if (passwordErrors[name]) {
      setPasswordErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const errs = validateProfileForm({
      name: profileForm.name,
      email: profileForm.email,
      bio: profileForm.bio,
    });
    if (Object.keys(errs).length > 0) {
      setProfileErrors(errs);
      return;
    }

    setSavingProfile(true);
    try {
      const response = await authService.updateProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        bio: profileForm.bio.trim(),
      });
      updateUser(response.data.user);
      toast.success('Profile details updated successfully.');
    } catch (err) {
      if (err.fieldErrors) setProfileErrors(err.fieldErrors);
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const errs = validateProfileForm({
      name: user?.name || profileForm.name,
      email: user?.email || profileForm.email,
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
      confirmNewPassword: passwordForm.confirmNewPassword,
    });

    const pwdOnlyErrs = {};
    if (!passwordForm.currentPassword) {
      pwdOnlyErrs.currentPassword = 'Current password is required.';
    }
    if (!passwordForm.newPassword) {
      pwdOnlyErrs.newPassword = 'New password is required.';
    }
    if (errs.newPassword) pwdOnlyErrs.newPassword = errs.newPassword;
    if (errs.confirmNewPassword) pwdOnlyErrs.confirmNewPassword = errs.confirmNewPassword;

    if (Object.keys(pwdOnlyErrs).length > 0) {
      setPasswordErrors(pwdOnlyErrs);
      return;
    }

    setSavingPassword(true);
    try {
      const response = await authService.updateProfile({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      updateUser(response.data.user);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      toast.success('Your password has been updated securely.');
    } catch (err) {
      if (err.fieldErrors) setPasswordErrors(err.fieldErrors);
      toast.error(err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.info('Logged out securely.');
    navigate('/login');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Account Summary Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white shadow-xs">
            {initials}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <p className="mt-1 text-xs text-slate-400">
              Member since {formatDateTime(user?.createdAt)}
            </p>
          </div>
        </div>
        <Button variant="danger" onClick={handleLogout}>
          <LogOut className="h-4 w-4" /> Logout
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile Details Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <User className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Personal Details</h3>
              <p className="text-xs text-slate-500">Update your name, email, and bio</p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                id="profile-name"
                name="name"
                type="text"
                value={profileForm.name}
                onChange={handleProfileChange}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  profileErrors.name
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
                }`}
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs text-rose-600">{profileErrors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="profile-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="profile-email"
                  name="email"
                  type="email"
                  value={profileForm.email}
                  onChange={handleProfileChange}
                  className={`w-full rounded-xl border py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                    profileErrors.email
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
                  }`}
                />
              </div>
              {profileErrors.email && (
                <p className="mt-1 text-xs text-rose-600">{profileErrors.email}</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="profile-bio" className="text-sm font-medium text-slate-700">
                  Bio / Role
                </label>
                <span className="text-xs text-slate-400">
                  {profileForm.bio.length}/{TASK_LIMITS.BIO_MAX}
                </span>
              </div>
              <textarea
                id="profile-bio"
                name="bio"
                rows={3}
                maxLength={TASK_LIMITS.BIO_MAX}
                value={profileForm.bio}
                onChange={handleProfileChange}
                placeholder="Tell us a bit about your role or goals..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              {profileErrors.bio && (
                <p className="mt-1 text-xs text-rose-600">{profileErrors.bio}</p>
              )}
            </div>

            <Button type="submit" loading={savingProfile} className="w-full">
              Save Profile Changes
            </Button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <KeyRound className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">Change Password</h3>
                <p className="text-xs text-slate-500">Keep your account secure</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showPasswords ? 'Hide' : 'Show'}
            </button>
          </div>

          <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="current-password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Current Password
              </label>
              <input
                id="current-password"
                name="currentPassword"
                type={showPasswords ? 'text' : 'password'}
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter current password"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  passwordErrors.currentPassword
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
                }`}
              />
              {passwordErrors.currentPassword && (
                <p className="mt-1 text-xs text-rose-600">{passwordErrors.currentPassword}</p>
              )}
            </div>

            <div>
              <label htmlFor="new-password" className="mb-1.5 block text-sm font-medium text-slate-700">
                New Password
              </label>
              <input
                id="new-password"
                name="newPassword"
                type={showPasswords ? 'text' : 'password'}
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                placeholder="Min 8 chars, upper, lower & number"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  passwordErrors.newPassword
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
                }`}
              />
              {passwordErrors.newPassword && (
                <p className="mt-1 text-xs text-rose-600">{passwordErrors.newPassword}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-new-password"
                name="confirmNewPassword"
                type={showPasswords ? 'text' : 'password'}
                value={passwordForm.confirmNewPassword}
                onChange={handlePasswordChange}
                placeholder="Re-enter new password"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  passwordErrors.confirmNewPassword
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
                }`}
              />
              {passwordErrors.confirmNewPassword && (
                <p className="mt-1 text-xs text-rose-600">{passwordErrors.confirmNewPassword}</p>
              )}
            </div>

            <Button type="submit" variant="secondary" loading={savingPassword} className="w-full">
              Update Password
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

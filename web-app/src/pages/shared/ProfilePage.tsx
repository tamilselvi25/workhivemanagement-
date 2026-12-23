import React, { useEffect, useState } from 'react';
import { Camera, Save, LogOut } from 'lucide-react';
import { authService } from '../../services';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { Avatar, Badge, Button, Card, Input, Skeleton } from '../../components/ui';
import { extractApiError } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';

export function ProfilePage() {
  const { refreshProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [designation, setDesignation] = useState('');
  const [tagCode, setTagCode] = useState('');
  const [role, setRole] = useState('');
  const [photoPath, setPhotoPath] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await authService.getMyProfile();
        if (!active) return;
        setFullName(data.full_name || '');
        setEmail(data.email || '');
        setPhoneNumber(data.phone_number || '');
        setDateOfBirth(data.date_of_birth || '');
        setDesignation(data.designation || '');
        setTagCode(data.tag_code || '');
        setRole(data.role || '');
        setPhotoPath(data.profile_photo || null);
      } catch (err) {
        showToast(extractApiError(err, 'Failed to load profile'), 'error');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [showToast]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast('Full name is required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('full_name', fullName.trim());
      if (phoneNumber.trim()) formData.append('phone_number', phoneNumber.trim());
      if (dateOfBirth) formData.append('date_of_birth', dateOfBirth);
      if (photoFile) formData.append('profile_photo', photoFile);

      await authService.updateMyProfile(formData);
      await refreshProfile();
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">Profile &amp; Settings</h1>
          <p className="text-sm text-[#757575]">Manage your WorkHive account details and photo.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          icon={<LogOut className="h-4 w-4" />}
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          Logout
        </Button>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-wrap items-center gap-5 pb-6 border-b border-neutral-100">
            <div className="relative">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-20 w-20 rounded-full object-cover border border-amber-300"
                />
              ) : (
                <Avatar src={photoPath} name={fullName} size="xl" />
              )}
              <label
                htmlFor="profile-photo-upload"
                className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#FFC107] text-[#212121] shadow-md hover:bg-[#FFA000] transition-colors"
                title="Upload profile photo"
              >
                <Camera className="h-4 w-4" />
                <input
                  id="profile-photo-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoChange}
                />
              </label>
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#212121]">{fullName || 'WorkHive User'}</h2>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge tone="yellow">{role}</Badge>
                {designation && <span className="text-xs text-[#757575]">{designation}</span>}
              </div>
              {tagCode && <p className="text-xs text-neutral-400">Tag Code: {tagCode}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              label="Email Address"
              type="email"
              value={email}
              disabled
              helperText="Managed by administrator"
            />
            <Input
              label="Phone Number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="e.g. 9876543210"
            />
            <Input
              label="Date of Birth"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
            <Input label="Designation" value={designation} disabled />
            <Input label="Tag Code" value={tagCode || '—'} disabled />
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" loading={saving} icon={<Save className="h-4 w-4" />}>
              Update Profile
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

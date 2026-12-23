import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { usersService } from '../../services';
import { Button, Card, Input, Select } from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError } from '../../utils/formatters';

export function AdminCreateUserPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('EMPLOYEE');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [tagCode, setTagCode] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [resume, setResume] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('full_name', fullName.trim());
      fd.append('email', email.trim());
      fd.append('password', password);
      fd.append('role', role);
      if (phoneNumber.trim()) fd.append('phone_number', phoneNumber.trim());
      if (dateOfBirth) fd.append('date_of_birth', dateOfBirth);
      if (tagCode.trim()) fd.append('tag_code', tagCode.trim());
      if (photo) fd.append('profile_photo', photo);
      if (resume) fd.append('resume', resume);

      await usersService.createUser(fd);
      showToast('User account created successfully.', 'success');
      navigate('/admin');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to create user.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/admin">
          <Button variant="outline" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">Create User Account</h1>
          <p className="text-sm text-[#757575]">
            Add a new Employee, Manager, HR, or Director account.
          </p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Jane Doe"
              required
            />
            <Select
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              options={[
                { value: 'EMPLOYEE', label: 'Employee' },
                { value: 'MANAGER', label: 'Manager' },
                { value: 'HR', label: 'HR' },
                { value: 'DIRECTOR', label: 'Director' },
              ]}
            />
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@workhive.com"
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
            />
            <Input
              label="Phone Number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Optional"
            />
            <Input
              label="Date of Birth"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
            <Input
              label="Tag Code"
              value={tagCode}
              onChange={(e) => setTagCode(e.target.value)}
              placeholder="Optional unique code"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 pt-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#212121]">
                Profile Photo (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPhoto(e.target.files?.[0] || null)}
                className="block w-full text-sm text-[#757575] file:mr-3 file:rounded-xl file:border-0 file:bg-[#FFF9C4] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-[#212121] hover:file:bg-[#FFC107]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#212121]">
                Resume / CV (Optional)
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setResume(e.target.files?.[0] || null)}
                className="block w-full text-sm text-[#757575] file:mr-3 file:rounded-xl file:border-0 file:bg-[#FFF9C4] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-[#212121] hover:file:bg-[#FFC107]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Link to="/admin">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button type="submit" loading={submitting} icon={<UserPlus className="h-4 w-4" />}>
              Create Account
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

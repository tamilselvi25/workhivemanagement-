import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowLeft, Shield } from 'lucide-react';
import { getRoleHomeRoute, useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';
import { Button, Input, Select } from '../components/ui';
import { extractApiError } from '../utils/formatters';

export function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [selectedRoleHint, setSelectedRoleHint] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getRoleHomeRoute(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(trimmedEmail, password);
      showToast(`Welcome back, ${loggedInUser.full_name} (${loggedInUser.role})`, 'success');
      navigate(getRoleHomeRoute(loggedInUser.role), { replace: true });
    } catch (err) {
      const msg = extractApiError(err, 'Invalid email or password.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDE7] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#757575] hover:text-[#212121] mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="rounded-3xl border border-amber-200 bg-white p-7 sm:p-8 shadow-lg">
          <div className="flex flex-col items-center text-center mb-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFC107] text-[#212121] text-xl font-extrabold shadow-xs mb-3">
              W
            </div>
            <h1 className="text-2xl font-extrabold text-[#212121]">Welcome to WorkHive</h1>
            <p className="mt-1 text-sm text-[#757575]">
              Sign in with your WorkHive account credentials
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Select
              label="Role (Optional)"
              value={selectedRoleHint}
              onChange={(e) => setSelectedRoleHint(e.target.value)}
              options={[
                { value: '', label: 'Auto-detect from account' },
                { value: 'DIRECTOR', label: 'Director' },
                { value: 'ADMIN', label: 'Admin' },
                { value: 'MANAGER', label: 'Manager' },
                { value: 'HR', label: 'HR' },
                { value: 'EMPLOYEE', label: 'Employee' },
              ]}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
              autoComplete="email"
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              autoComplete="current-password"
              required
            />

            <Button type="submit" className="w-full" size="lg" loading={submitting}>
              Login
            </Button>
          </form>

          <div className="mt-6 rounded-xl bg-[#FFFDE7] border border-amber-100 p-3.5 text-xs text-[#757575] flex items-start gap-2.5">
            <Shield className="h-4 w-4 text-[#FFA000] shrink-0 mt-0.5" />
            <span>
              Your role is verified automatically by the server. Need an account or password reset?
              Please contact your WorkHive Administrator.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

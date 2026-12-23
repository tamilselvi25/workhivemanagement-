import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Search, Trash2, UserPlus, Users } from 'lucide-react';
import { usersService } from '../../services';
import type { UserListItem, UserRole } from '../../types';
import {
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  Select,
  StatCard,
  Table,
  type TableColumn,
  TableSkeleton,
} from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiError } from '../../utils/formatters';

export function AdminDashboardPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);

  // Edit modal
  const [editingUser, setEditingUser] = useState<UserListItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('EMPLOYEE');
  const [editPassword, setEditPassword] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete confirm
  const [deletingUser, setDeletingUser] = useState<UserListItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await usersService.getAdminUsers(roleFilter || undefined);
      setUsers(data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load users.'));
    } finally {
      setLoading(false);
    }
  }, [roleFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = users.filter((u) => {
    if (!debouncedSearch.trim()) return true;
    const q = debouncedSearch.toLowerCase();
    return (
      u.full_name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  const openEdit = (u: UserListItem) => {
    setEditingUser(u);
    setEditName(u.full_name);
    setEditEmail(u.email);
    setEditRole(u.role);
    setEditPassword('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('full_name', editName.trim());
      fd.append('email', editEmail.trim());
      fd.append('role', editRole);
      if (editPassword.trim()) {
        fd.append('password', editPassword.trim());
      }
      await usersService.updateUser(editingUser.id, fd);
      showToast('User updated successfully.', 'success');
      setEditingUser(null);
      loadUsers();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update user.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    setDeleting(true);
    try {
      await usersService.deleteUser(deletingUser.id);
      showToast('User deleted successfully.', 'success');
      setDeletingUser(null);
      setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id));
    } catch (err) {
      showToast(extractApiError(err, 'Failed to delete user.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns: TableColumn<UserListItem>[] = [
    {
      key: 'user',
      header: 'User',
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar src={u.profile_photo} name={u.full_name} size="sm" />
          <div>
            <p className="font-semibold text-[#212121]">{u.full_name}</p>
            <p className="text-xs text-[#757575]">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => <Badge tone="yellow">{u.role}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (u) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => openEdit(u)}
            icon={<Pencil className="h-3.5 w-3.5" />}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setDeletingUser(u)}
            icon={<Trash2 className="h-3.5 w-3.5" />}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const counts = {
    total: users.length,
    managers: users.filter((u) => u.role === 'MANAGER').length,
    hr: users.filter((u) => u.role === 'HR').length,
    employees: users.filter((u) => u.role === 'EMPLOYEE').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">Admin User Management</h1>
          <p className="text-sm text-[#757575]">
            Create, filter, update, and manage all WorkHive accounts.
          </p>
        </div>
        <Link to="/admin/users/new">
          <Button icon={<UserPlus className="h-4 w-4" />}>Create Account</Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Accounts" value={counts.total} tone="yellow" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Managers" value={counts.managers} tone="blue" />
        <StatCard label="HR Staff" value={counts.hr} tone="pink" />
        <StatCard label="Employees" value={counts.employees} tone="green" />
      </div>

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder="Search by name, email, or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="w-full sm:w-52">
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              options={[
                { value: '', label: 'All Roles' },
                { value: 'ADMIN', label: 'Admin' },
                { value: 'DIRECTOR', label: 'Director' },
                { value: 'MANAGER', label: 'Manager' },
                { value: 'HR', label: 'HR' },
                { value: 'EMPLOYEE', label: 'Employee' },
              ]}
            />
          </div>
        </div>
      </Card>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <Card className="border-red-200 bg-red-50 text-center py-8">
          <p className="text-sm text-red-700 mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={loadUsers}>
            Retry
          </Button>
        </Card>
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No users found"
          description="Try adjusting your search or role filter, or create a new user account."
        />
      ) : (
        <Table columns={columns} data={filteredUsers} keyExtractor={(u) => u.id} />
      )}

      <Modal
        open={!!editingUser}
        onClose={() => setEditingUser(null)}
        title={`Edit User — ${editingUser?.full_name || ''}`}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <Input
            label="Full Name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            required
          />
          <Input
            label="Email"
            type="email"
            value={editEmail}
            onChange={(e) => setEditEmail(e.target.value)}
            required
          />
          <Select
            label="Role"
            value={editRole}
            onChange={(e) => setEditRole(e.target.value as UserRole)}
            options={[
              { value: 'EMPLOYEE', label: 'Employee' },
              { value: 'MANAGER', label: 'Manager' },
              { value: 'HR', label: 'HR' },
              { value: 'DIRECTOR', label: 'Director' },
              { value: 'ADMIN', label: 'Admin' },
            ]}
          />
          <Input
            label="New Password (Optional)"
            type="password"
            placeholder="Leave blank to keep current password"
            value={editPassword}
            onChange={(e) => setEditPassword(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditingUser(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deletingUser}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete User Account"
        message={`Are you sure you want to permanently delete ${deletingUser?.full_name} (${deletingUser?.email})?`}
        confirmLabel="Delete"
      />
    </div>
  );
}

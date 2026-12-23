import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users } from 'lucide-react';
import { usersService } from '../../services';
import type { UserListItem } from '../../types';
import { Avatar, Card, EmptyState, Input, TableSkeleton } from '../../components/ui';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiError } from '../../utils/formatters';

export function HrEmployeesPage() {
  const [employees, setEmployees] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 250);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await usersService.getHREmployees();
        if (active) setEmployees(data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load employees.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = employees.filter((e) => {
    if (!debounced.trim()) return true;
    const q = debounced.toLowerCase();
    return e.full_name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121]">Employees</h1>
        <p className="text-sm text-[#757575]">
          Inspect employee profiles, resumes, and assigned projects.
        </p>
      </div>

      <Card className="p-4">
        <Input
          placeholder="Search employees by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
        />
      </Card>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <Card className="border-red-200 bg-red-50 text-center py-8">
          <p className="text-sm text-red-700">{error}</p>
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No matching employees"
          description="Try a different search query."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((emp) => (
            <Link key={emp.id} to={`/hr/employees/${emp.id}`}>
              <Card className="h-full hover:border-amber-300 hover:shadow-md transition-all">
                <div className="flex items-center gap-3.5">
                  <Avatar src={emp.profile_photo} name={emp.full_name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-[#212121]">{emp.full_name}</h3>
                    <p className="truncate text-xs text-[#757575]">{emp.email}</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {emp.phone_number || 'No phone number'}
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

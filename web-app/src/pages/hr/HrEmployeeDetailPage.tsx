import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, FolderKanban, Mail, Phone, Calendar } from 'lucide-react';
import { usersService } from '../../services';
import type { HREmployeeDetail } from '../../types';
import { Avatar, Badge, Button, Card, EmptyState, Skeleton, StatusBadge } from '../../components/ui';
import { extractApiError, formatDate } from '../../utils/formatters';
import { resolveMediaUrl } from '../../utils/media';

export function HrEmployeeDetailPage() {
  const { id } = useParams();
  const [employee, setEmployee] = useState<HREmployeeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    (async () => {
      try {
        const data = await usersService.getHREmployeeDetail(Number(id));
        if (active) setEmployee(data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load employee details.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <Card className="border-red-200 bg-red-50 text-center py-8">
        <p className="text-sm text-red-700">{error || 'Employee not found.'}</p>
      </Card>
    );
  }

  const resumeUrl = resolveMediaUrl(employee.resume);

  return (
    <div className="space-y-6">
      <Link to="/hr/employees">
        <Button variant="outline" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
          Back to Employees
        </Button>
      </Link>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar src={employee.profile_photo} name={employee.full_name} size="xl" />
            <div>
              <h1 className="text-xl font-extrabold text-[#212121]">{employee.full_name}</h1>
              <div className="mt-1 flex items-center gap-2 flex-wrap">
                <Badge tone="yellow">{employee.designation || 'Employee'}</Badge>
                {employee.tag_code && (
                  <span className="text-xs text-[#757575]">Tag: {employee.tag_code}</span>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#757575]">
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" /> {employee.email}
                </span>
                {employee.phone_number && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> {employee.phone_number}
                  </span>
                )}
                {employee.date_of_birth && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> DOB: {formatDate(employee.date_of_birth)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {resumeUrl && (
            <a href={resumeUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary" size="sm" icon={<Download className="h-4 w-4" />}>
                Download Resume
              </Button>
            </a>
          )}
        </div>
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-bold text-[#212121]">Assigned Projects</h2>
        {employee.projects.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="h-6 w-6" />}
            title="No assigned projects"
            description="This employee is not currently assigned to any team project."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {employee.projects.map((p) => (
              <Card key={p.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-[#212121]">{p.name || p.title}</h3>
                    {p.managed_by && (
                      <p className="text-xs text-[#757575]">Managed by {p.managed_by}</p>
                    )}
                  </div>
                  <StatusBadge status={p.status} />
                </div>
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-[#757575] mb-1">
                    <span>Progress</span>
                    <span className="font-semibold text-[#212121]">{p.progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#FFC107]"
                      style={{ width: `${Math.min(100, Math.max(0, p.progress))}%` }}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { teamsService, usersService } from '../../services';
import type { UserListItem } from '../../types';
import { Avatar, Button, Card, Input, Skeleton } from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError } from '../../utils/formatters';

export function ManagerCreateTeamPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [teamName, setTeamName] = useState('');
  const [teamCode, setTeamCode] = useState('');
  const [employees, setEmployees] = useState<UserListItem[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const list = await usersService.getHREmployees();
        setEmployees(list);
      } catch (err) {
        showToast(extractApiError(err, 'Failed to load employees.'), 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, [showToast]);

  const toggleMember = (id: number) => {
    setSelectedMembers((prev) => {
      if (prev.includes(id)) return prev.filter((m) => m !== id);
      if (prev.length >= 6) {
        showToast('Maximum 6 members allowed per team.', 'error');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMembers.length === 0) {
      showToast('Please select at least 1 team member.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await teamsService.createTeam({
        team_name: teamName.trim(),
        team_code: teamCode.trim(),
        members: selectedMembers,
      });
      showToast('Team created successfully.', 'success');
      navigate('/manager/teams');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to create team.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/manager/teams">
          <Button variant="outline" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">Create Team</h1>
          <p className="text-sm text-[#757575]">Select up to 6 employees for your new team.</p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Team Name"
              placeholder="e.g. Core Mobile Squad"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              required
            />
            <Input
              label="Team Code"
              placeholder="e.g. TEAM-01"
              value={teamCode}
              onChange={(e) => setTeamCode(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-[#212121]">
                Select Members ({selectedMembers.length} / 6)
              </label>
            </div>
            {loading ? (
              <Skeleton className="h-40 w-full" />
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 max-h-72 overflow-y-auto pr-1">
                {employees.map((emp) => {
                  const selected = selectedMembers.includes(emp.id);
                  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => toggleMember(emp.id)}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#FFA000] bg-[#FFF9C4]'
                          : 'border-neutral-200 bg-white hover:bg-neutral-50'
                      }`}
                    >
                      <Avatar src={emp.profile_photo} name={emp.full_name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#212121]">
                          {emp.full_name}
                        </p>
                        <p className="truncate text-xs text-[#757575]">{emp.email}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Link to="/manager/teams">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button type="submit" loading={submitting} icon={<UserPlus className="h-4 w-4" />}>
              Create Team
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

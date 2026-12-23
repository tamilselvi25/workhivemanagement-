import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, FolderPlus } from 'lucide-react';
import { projectsService, teamsService } from '../../services';
import type { TeamItem } from '../../types';
import { Button, Card, Input, Select, Textarea } from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError } from '../../utils/formatters';

export function ManagerCreateProjectPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [reviewOn, setReviewOn] = useState('');
  const [budget, setBudget] = useState('');
  const [teamId, setTeamId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const list = await teamsService.getManagerTeams();
        setTeams(list);
      } catch {
        // Optional team
      }
    })();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('description', description.trim());
      fd.append('deadline', deadline);
      if (reviewOn) fd.append('review_on', reviewOn);
      fd.append('budget', budget);
      if (teamId) fd.append('team_id', teamId);
      if (file) fd.append('files', file);

      await projectsService.createProject(fd);
      showToast('Project created successfully.', 'success');
      navigate('/manager/projects');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to create project.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/manager/projects">
          <Button variant="outline" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">Add Client Project</h1>
          <p className="text-sm text-[#757575]">Create a new project and optionally assign a team.</p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Project Title"
            placeholder="e.g. Mobile App Redesign"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Textarea
            label="Description"
            rows={4}
            placeholder="Describe project scope and deliverables..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
            <Input
              label="Review On (Optional)"
              type="date"
              value={reviewOn}
              onChange={(e) => setReviewOn(e.target.value)}
            />
            <Input
              label="Budget"
              type="number"
              step="0.01"
              placeholder="e.g. 25000"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              required
            />
            <Select
              label="Assign Team (Optional)"
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
              options={[
                { value: '', label: 'Unassigned' },
                ...teams.map((t) => ({
                  value: String(t.id),
                  label: `${t.team_name} (${t.team_code})`,
                })),
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#212121]">
              Project Brief / Attachment (Optional)
            </label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-[#757575] file:mr-3 file:rounded-xl file:border-0 file:bg-[#FFF9C4] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-[#212121] hover:file:bg-[#FFC107]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Link to="/manager/projects">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button type="submit" loading={submitting} icon={<FolderPlus className="h-4 w-4" />}>
              Create Project
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

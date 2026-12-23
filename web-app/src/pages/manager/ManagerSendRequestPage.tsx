import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import { projectsService, requestsService } from '../../services';
import type { ManagerRequestType, ProjectItem } from '../../types';
import { Button, Card, Input, Select, Textarea } from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError } from '../../utils/formatters';

export function ManagerSendRequestPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [projectId, setProjectId] = useState('');
  const [requestType, setRequestType] = useState<ManagerRequestType>('BUDGET');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [count, setCount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const list = await projectsService.getManagerProjects();
        setProjects(list);
        if (list[0]) setProjectId(String(list[0].id));
      } catch (err) {
        showToast(extractApiError(err, 'Failed to load your projects.'), 'error');
      }
    })();
  }, [showToast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) {
      showToast('Please select a project first.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await requestsService.createManagerRequest({
        title: title.trim(),
        subject: subject.trim(),
        request_type: requestType,
        count: count ? Number(count) : null,
        project: Number(projectId),
      });
      showToast('Request sent to Director.', 'success');
      navigate('/manager');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to send request.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#212121]">Send Request to Director</h1>
        <p className="text-sm text-[#757575]">
          Request a budget increase, timeline extension, or additional team member.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Project"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            options={
              projects.length > 0
                ? projects.map((p) => ({ value: String(p.id), label: p.title || p.name || `Project #${p.id}` }))
                : [{ value: '', label: 'No projects available' }]
            }
          />
          <Select
            label="Request Type"
            value={requestType}
            onChange={(e) => setRequestType(e.target.value as ManagerRequestType)}
            options={[
              { value: 'BUDGET', label: 'Budget Increase' },
              { value: 'TIME', label: 'Timeline Extension' },
              { value: 'MEMBER', label: 'Add Member' },
            ]}
          />
          <Input
            label="Title"
            placeholder="e.g. Q4 Cloud Budget Increase"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Input
            label={
              requestType === 'BUDGET'
                ? 'Amount ($)'
                : requestType === 'TIME'
                  ? 'Additional Weeks'
                  : 'Member Count'
            }
            type="number"
            placeholder="Optional numeric value"
            value={count}
            onChange={(e) => setCount(e.target.value)}
          />
          <Textarea
            label="Justification / Subject"
            rows={4}
            placeholder="Explain why this request is needed..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
          <div className="flex justify-end">
            <Button type="submit" loading={submitting} icon={<Send className="h-4 w-4" />}>
              Submit Request
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

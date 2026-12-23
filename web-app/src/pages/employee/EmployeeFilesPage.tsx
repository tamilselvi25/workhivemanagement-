import React, { useCallback, useEffect, useState } from 'react';
import { Download, FileText, Trash2, Upload } from 'lucide-react';
import { filesService } from '../../services';
import type { EmployeeFile } from '../../types';
import { Button, Card, ConfirmDialog, EmptyState, Skeleton } from '../../components/ui';
import { useToast } from '../../store/ToastContext';
import { extractApiError, formatDateTime } from '../../utils/formatters';
import { resolveMediaUrl } from '../../utils/media';

export function EmployeeFilesPage() {
  const { showToast } = useToast();
  const [files, setFiles] = useState<EmployeeFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingFile, setDeletingFile] = useState<EmployeeFile | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadFiles = useCallback(async () => {
    setLoading(true);
    try {
      const data = await filesService.getMyFiles();
      setFiles(data);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load files.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await filesService.uploadFile(file);
      showToast('File uploaded successfully.', 'success');
      loadFiles();
    } catch (err) {
      showToast(extractApiError(err, 'Upload failed.'), 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async () => {
    if (!deletingFile) return;
    setDeleting(true);
    try {
      await filesService.deleteFile(deletingFile.id);
      showToast('File deleted.', 'success');
      setDeletingFile(null);
      setFiles((prev) => prev.filter((f) => f.id !== deletingFile.id));
    } catch (err) {
      showToast(extractApiError(err, 'Failed to delete file.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#212121]">My Work Files</h1>
          <p className="text-sm text-[#757575]">Upload and manage your work documents.</p>
        </div>
        <label className="cursor-pointer">
          <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
          <span className="inline-flex items-center gap-2 rounded-xl bg-[#FFC107] hover:bg-[#FFA000] px-4 py-2 text-sm font-semibold text-[#212121] shadow-sm transition-colors">
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : 'Upload File'}
          </span>
        </label>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : files.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="No files uploaded"
          description="Upload work documents, reports, or deliverables here."
        />
      ) : (
        <div className="space-y-3">
          {files.map((f) => {
            const url = resolveMediaUrl(f.file);
            return (
              <Card key={f.id} className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF9C4] text-[#FFA000] shrink-0">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-sm text-[#212121]">{f.file_name}</p>
                    <p className="text-xs text-neutral-400">
                      Uploaded {formatDateTime(f.uploaded_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {url && (
                    <a href={url} target="_blank" rel="noreferrer">
                      <Button variant="outline" size="sm" icon={<Download className="h-3.5 w-3.5" />}>
                        Download
                      </Button>
                    </a>
                  )}
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeletingFile(f)}
                    icon={<Trash2 className="h-3.5 w-3.5" />}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!deletingFile}
        onClose={() => setDeletingFile(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete File"
        message={`Are you sure you want to delete "${deletingFile?.file_name}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}

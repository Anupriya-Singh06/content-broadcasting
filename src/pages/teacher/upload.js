import { useState, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Upload, X, ImageIcon, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '@/components/layout/AppLayout';
import withAuth from '@/components/layout/withAuth';
import Button from '@/components/ui/Button';
import { FormField, Input, Textarea, Select } from '@/components/ui/Form';
import { cn, validateFile } from '@/utils/helpers';
import mockApi from '@/lib/mockApi';

const SUBJECTS = [
  'Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology',
  'History', 'Geography', 'English', 'Computer Science', 'Art', 'Music', 'Physical Education',
];

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(120, 'Max 120 characters'),
  subject: z.string().min(1, 'Subject is required'),
  description: z.string().optional(),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  rotationDuration: z.coerce.number().min(5, 'Min 5 seconds').max(3600, 'Max 1 hour').optional(),
}).refine(
  (data) => !data.startTime || !data.endTime || new Date(data.endTime) > new Date(data.startTime),
  { message: 'End time must be after start time', path: ['endTime'] }
);

function UploadContentPage() {
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [fileError, setFileError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { rotationDuration: 30 },
  });

  const handleFileSelect = useCallback((selectedFile) => {
    const error = validateFile(selectedFile);
    if (error) {
      setFileError(error);
      setFile(null);
      setFilePreview(null);
      return;
    }
    setFileError('');
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onload = (e) => setFilePreview(e.target.result);
    reader.readAsDataURL(selectedFile);
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFileSelect(dropped);
  }, [handleFileSelect]);

  const onSubmit = async (data) => {
    if (!file) {
      setFileError('Please select a file to upload.');
      return;
    }

    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => v !== undefined && formData.append(k, v));
    formData.append('file', file);

    let progressInterval;
    try {
      // Simulate upload progress
      setUploadProgress(0);
      progressInterval = setInterval(() => {
        setUploadProgress((p) => Math.min(p + 15, 85));
      }, 200);

      await mockApi.uploadContent(formData);

      clearInterval(progressInterval);
      setUploadProgress(100);

      toast.success('Content uploaded successfully! Pending approval.');
      reset();
      setFile(null);
      setFilePreview(null);
      setTimeout(() => setUploadProgress(0), 1000);
    } catch (err) {
      clearInterval(progressInterval);
      setUploadProgress(0);
      toast.error(err.message || 'Upload failed. Please try again.');
    }
  };

  return (
    <AppLayout title="Upload Content">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-ink-900 mb-1">Upload Content</h1>
        <p className="text-sm text-ink-400">Add new lesson material for approval and broadcasting.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-xl border border-ink-100 p-6 space-y-5">
            <h2 className="font-display font-semibold text-ink-900 border-b border-ink-50 pb-3">
              Content Details
            </h2>

            <FormField label="Title" error={errors.title?.message} required>
              <Input
                placeholder="e.g. Introduction to Algebra"
                error={errors.title?.message}
                {...register('title')}
              />
            </FormField>

            <FormField label="Subject" error={errors.subject?.message} required>
              <Select error={errors.subject?.message} {...register('subject')}>
                <option value="">Select a subject…</option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </FormField>

            <FormField label="Description" error={errors.description?.message}>
              <Textarea
                placeholder="Briefly describe this content…"
                rows={3}
                {...register('description')}
              />
            </FormField>
          </div>

          {/* Scheduling */}
          <div className="bg-white rounded-xl border border-ink-100 p-6 space-y-5">
            <h2 className="font-display font-semibold text-ink-900 border-b border-ink-50 pb-3">
              Schedule
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Start Time" error={errors.startTime?.message} required>
                <Input
                  type="datetime-local"
                  error={errors.startTime?.message}
                  {...register('startTime')}
                />
              </FormField>
              <FormField label="End Time" error={errors.endTime?.message} required>
                <Input
                  type="datetime-local"
                  error={errors.endTime?.message}
                  {...register('endTime')}
                />
              </FormField>
            </div>

            <FormField
              label="Rotation Duration (seconds)"
              error={errors.rotationDuration?.message}
              hint="How long this content displays before rotating to the next."
            >
              <Input
                type="number"
                min={5}
                max={3600}
                placeholder="30"
                error={errors.rotationDuration?.message}
                {...register('rotationDuration')}
              />
            </FormField>
          </div>

          {/* File Upload */}
          <div className="bg-white rounded-xl border border-ink-100 p-6">
            <h2 className="font-display font-semibold text-ink-900 border-b border-ink-50 pb-3 mb-5">
              File Upload
            </h2>

            {/* Drop zone */}
            <div
              onDrop={onDrop}
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-150',
                isDragOver
                  ? 'border-ink-900 bg-ink-50'
                  : fileError
                  ? 'border-rose-300 bg-rose-50'
                  : 'border-ink-200 hover:border-ink-400 hover:bg-ink-50'
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.gif"
                className="hidden"
                onChange={(e) => e.target.files[0] && handleFileSelect(e.target.files[0])}
              />
              {file ? (
                <div className="flex items-center gap-3 justify-center">
                  <CheckCircle size={20} className="text-emerald-500" />
                  <div className="text-left">
                    <p className="text-sm font-medium text-ink-900">{file.name}</p>
                    <p className="text-xs text-ink-400">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setFile(null); setFilePreview(null); setFileError(''); }}
                    className="ml-2 text-ink-400 hover:text-rose-500"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <>
                  <Upload size={24} className="text-ink-300 mx-auto mb-3" />
                  <p className="text-sm font-medium text-ink-700">
                    Drop file here or <span className="text-ink-900 underline">browse</span>
                  </p>
                  <p className="text-xs text-ink-400 mt-1">JPG, PNG, GIF · Max 10 MB</p>
                </>
              )}
            </div>

            {fileError && (
              <div className="flex items-center gap-2 mt-3 text-rose-600">
                <AlertCircle size={14} />
                <p className="text-sm">{fileError}</p>
              </div>
            )}

            {/* Upload progress */}
            {uploadProgress > 0 && (
              <div className="mt-4">
                <div className="flex justify-between text-xs text-ink-400 mb-1">
                  <span>Uploading…</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-1.5 bg-ink-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-ink-900 rounded-full transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={!file}
            size="lg"
            className="w-full"
          >
            <Upload size={16} />
            Submit for Approval
          </Button>
        </form>

        {/* Preview panel */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-ink-100 p-5 sticky top-6">
            <h3 className="font-display font-semibold text-ink-900 mb-4">Preview</h3>
            {filePreview ? (
              <img
                src={filePreview}
                alt="Preview"
                className="w-full rounded-lg object-cover aspect-video"
              />
            ) : (
              <div className="aspect-video rounded-lg bg-ink-50 flex flex-col items-center justify-center">
                <ImageIcon size={28} className="text-ink-200 mb-2" />
                <p className="text-xs text-ink-300">No file selected</p>
              </div>
            )}
            <div className="mt-4 text-xs text-ink-400 space-y-1">
              <p>• Accepted: JPG, PNG, GIF</p>
              <p>• Max size: 10 MB</p>
              <p>• Content will be reviewed before going live</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default withAuth(UploadContentPage, ['teacher']);

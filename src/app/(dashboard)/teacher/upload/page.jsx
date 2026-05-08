'use client';

/**
 * Upload Content Page  –  /teacher/upload
 *
 * ─── Fix: forwardRef warning ──────────────────────────────────────────────────
 * All six uses of register() in this form spread onto custom components:
 *   <Input   {...register('title')}            />
 *   <Select  {...register('subject')}          />
 *   <Textarea{...register('description')}      />
 *   <Input   {...register('startTime')}        />
 *   <Input   {...register('endTime')}          />
 *   <Input   {...register('rotationDuration')} />
 *
 * register() returns { name, ref, onChange, onBlur }.  Without forwardRef,
 * the `ref` was silently dropped — RHF couldn't focus invalid fields on
 * submit.  The fix lives in Input.jsx (forwardRef on all three exports);
 * this page requires no structural change.
 *
 * ─── Other fixes ─────────────────────────────────────────────────────────────
 * • Removed unused imports: Image as ImageIcon, RotateCw, Clock.
 * • clearFile() now resets fileInputRef.current.value so re-selecting the
 *   same file after clearing fires onChange correctly.
 * • validateAndSetFile wrapped in useCallback for stable onDrop deps.
 * • Drop zone has role="button" + keyboard (Enter) support for a11y.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useCallback, useRef } from 'react';
import { useRouter }   from 'next/navigation';
import { useForm }     from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast           from 'react-hot-toast';
import Image           from 'next/image';
import { Upload, X, FileImage, ArrowLeft, CheckCircle } from 'lucide-react';
import { useAuth }             from '@/context/AuthContext';
import { uploadContent }       from '@/services/content.service';
import { uploadContentSchema } from '@/utils/validators';
import { SUBJECTS }            from '@/lib/mockData';
import { formatFileSize }      from '@/utils/helpers';
import DashboardLayout         from '@/components/layout/DashboardLayout';
import { Card }                from '@/components/ui';
import Button                  from '@/components/ui/Button';
import Input, { Textarea, Select } from '@/components/ui/Input';

export default function UploadContentPage() {
  const { user } = useAuth();
  const router   = useRouter();

  const [file,      setFile]      = useState(null);
  const [preview,   setPreview]   = useState(null);
  const [fileError, setFileError] = useState('');
  const [dragging,  setDragging]  = useState(false);
  const [uploading, setUploading] = useState(false);

  // Ref to the hidden <input type="file"> element.
  const fileInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset: resetForm,
  } = useForm({ resolver: zodResolver(uploadContentSchema) });

  // ── File helpers ────────────────────────────────────────────────────────────

  const validateAndSetFile = useCallback((f) => {
    setFileError('');
    const ALLOWED = ['image/jpeg', 'image/png', 'image/gif'];
    if (!ALLOWED.includes(f.type)) {
      setFileError('Only JPG, PNG, and GIF files are allowed.');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setFileError('File must be under 10 MB.');
      return;
    }
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(f);
  }, []);

  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    if (f) validateAndSetFile(f);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) validateAndSetFile(f);
  }, [validateAndSetFile]);

  const clearFile = useCallback(() => {
    setFile(null);
    setPreview(null);
    setFileError('');
    // Reset the native input so the same file can be re-selected after clearing.
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  // ── Submit ──────────────────────────────────────────────────────────────────

  const onSubmit = async (data) => {
    if (!file) {
      setFileError('Please select a file before submitting.');
      return;
    }
    setUploading(true);
    try {
      await uploadContent({ ...data, file, teacher: user });
      toast.success('Content uploaded! Awaiting principal approval.');
      resetForm();
      clearFile();
      router.push('/teacher/my-content');
    } catch (err) {
      toast.error(err.message ?? 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const minDateTime = new Date().toISOString().slice(0, 16);

  return (
    <DashboardLayout
      title="Upload Content"
      subtitle="Fill in the details and upload your educational material."
      action={
        <Button variant="ghost" icon={ArrowLeft} onClick={() => router.back()}>
          Back
        </Button>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Left: form fields ── */}
          <div className="lg:col-span-2 space-y-5">

            <Card>
              <h3 className="font-display font-semibold text-white text-sm mb-4 pb-3 border-b border-surface-700/50">
                Content Details
              </h3>
              <div className="space-y-4">
                {/*
                 * register() returns { name:'title', ref, onChange, onBlur }.
                 * forwardRef in Input forwards `ref` to the real <input> DOM
                 * node so RHF can focus this field when it's invalid.
                 */}
                <Input
                  label="Title *"
                  placeholder="e.g. Introduction to Photosynthesis"
                  error={errors.title?.message}
                  {...register('title')}
                />
                <Select
                  label="Subject *"
                  error={errors.subject?.message}
                  {...register('subject')}
                >
                  <option value="">Select a subject…</option>
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
                <Textarea
                  label="Description"
                  placeholder="Brief description of this content…"
                  error={errors.description?.message}
                  {...register('description')}
                />
              </div>
            </Card>

            <Card>
              <h3 className="font-display font-semibold text-white text-sm mb-4 pb-3 border-b border-surface-700/50">
                Scheduling
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Start Time *"
                  type="datetime-local"
                  min={minDateTime}
                  error={errors.startTime?.message}
                  {...register('startTime')}
                />
                <Input
                  label="End Time *"
                  type="datetime-local"
                  min={minDateTime}
                  error={errors.endTime?.message}
                  {...register('endTime')}
                />
                <div className="sm:col-span-2">
                  <Input
                    label="Rotation Duration (seconds)"
                    type="number"
                    min={5}
                    max={3600}
                    placeholder="20"
                    error={errors.rotationDuration?.message}
                    {...register('rotationDuration')}
                  />
                  <p className="text-xs text-slate-600 mt-1.5">
                    How long each slide shows on the live page before advancing (5–3600 s).
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* ── Right: file upload + actions ── */}
          <div className="space-y-5">
            <Card>
              <h3 className="font-display font-semibold text-white text-sm mb-4 pb-3 border-b border-surface-700/50">
                Upload File *
              </h3>

              {preview ? (
                <div className="space-y-3">
                  <div className="relative rounded-lg overflow-hidden bg-surface-900 aspect-video">
                    <Image
                      src={preview}
                      alt="Selected file preview"
                      fill
                      className="object-contain"
                      unoptimized
                    />
                    <button
                      type="button"
                      onClick={clearFile}
                      aria-label="Remove selected file"
                      className="absolute top-2 right-2 w-7 h-7 bg-surface-900/80 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors"
                    >
                      <X className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 p-2.5 bg-green-400/5 border border-green-400/15 rounded-lg">
                    <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs text-white font-medium truncate">{file.name}</p>
                      <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Upload area – click or drag a file here"
                  onDragOver={(e) => { e.preventDefault(); setDragging(true);  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer select-none transition-all duration-200 ${
                    dragging
                      ? 'border-brand-500 bg-brand-500/5'
                      : 'border-surface-600 hover:border-surface-500 hover:bg-surface-800/30'
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${dragging ? 'bg-brand-500/20' : 'bg-surface-700'}`}>
                      <FileImage
                        className={`w-6 h-6 ${dragging ? 'text-brand-400' : 'text-slate-400'}`}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-sm font-medium text-white">
                      {dragging ? 'Drop it here!' : 'Drag & drop or click to browse'}
                    </p>
                    <p className="text-xs text-slate-500">JPG, PNG, GIF · Max 10 MB</p>
                  </div>
                </div>
              )}

              {/* Hidden native file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif"
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
                onChange={onFileChange}
              />

              {fileError && (
                <p role="alert" className="text-xs text-red-400 mt-2">{fileError}</p>
              )}
            </Card>

            <Button
              type="submit"
              loading={uploading}
              icon={Upload}
              size="lg"
              className="w-full"
            >
              {uploading ? 'Uploading…' : 'Submit for Approval'}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="w-full"
              onClick={() => { resetForm(); clearFile(); }}
            >
              Clear Form
            </Button>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}

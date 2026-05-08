'use client';

/**
 * Pending Approvals Page  –  /principal/pending
 *
 * ─── Fix: forwardRef warning ──────────────────────────────────────────────────
 * The rejection modal used:
 *   <Textarea {...register('reason')} />
 *
 * register() returns { name, ref, onChange, onBlur }.  Without forwardRef,
 * `ref` was dropped — RHF couldn't focus the textarea when 'reason' was
 * missing on submit.  Now that Textarea uses forwardRef, the ref is correctly
 * forwarded to the underlying <textarea> DOM element.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useCallback } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import {
  CheckSquare, CheckCircle, XCircle,
  Eye, Clock, User, BookOpen,
} from 'lucide-react';
import { getPendingContent }             from '@/services/content.service';
import { approveContent, rejectContent } from '@/services/approval.service';
import { useAsync, useMutation }         from '@/hooks/useAsync';
import { useForm }                       from 'react-hook-form';
import { zodResolver }                   from '@hookform/resolvers/zod';
import { rejectSchema }                  from '@/utils/validators';
import DashboardLayout                   from '@/components/layout/DashboardLayout';
import { EmptyState, SkeletonCard, Badge, Modal } from '@/components/ui';
import Button                            from '@/components/ui/Button';
import { Textarea }                      from '@/components/ui/Input';
import {
  formatDateShort,
  getScheduleStatus,
  scheduleStatusConfig,
} from '@/utils/helpers';

export default function PendingApprovalsPage() {
  const [rejectTarget, setRejectTarget] = useState(null);
  const [previewItem,  setPreviewItem]  = useState(null);
  const [approvingId,  setApprovingId]  = useState(null);

  const {
    data: pending,
    loading,
    execute: reload,
  } = useAsync(getPendingContent, [], { immediate: true });

  const { mutate: approve }                    = useMutation(approveContent);
  const { mutate: reject, loading: rejecting } = useMutation(rejectContent);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset: resetForm,
  } = useForm({ resolver: zodResolver(rejectSchema) });

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleApprove = useCallback(async (id) => {
    setApprovingId(id);
    try {
      await approve(id);
      toast.success('Content approved!');
      await reload();
    } catch (err) {
      toast.error(err?.message ?? 'Failed to approve. Please try again.');
    } finally {
      setApprovingId(null);
    }
  }, [approve, reload]);

  const openRejectModal = useCallback((item) => {
    setRejectTarget(item);
    resetForm();
  }, [resetForm]);

  const handleReject = useCallback(async ({ reason }) => {
    try {
      await reject(rejectTarget.id, reason);
      toast.success('Content rejected.');
      setRejectTarget(null);
      await reload();
    } catch (err) {
      toast.error(err?.message ?? 'Failed to reject. Please try again.');
    }
  }, [reject, rejectTarget, reload]);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <DashboardLayout
      title="Pending Approvals"
      subtitle="Review and action submitted content from teachers."
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }, (_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : pending?.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="Nothing to review"
          description="All submissions have been reviewed. Great work!"
        />
      ) : (
        <>
          <p className="text-xs text-slate-500 mb-4">
            {pending.length} submission{pending.length !== 1 ? 's' : ''} awaiting review
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {pending.map((item) => (
              <PendingCard
                key={item.id}
                item={item}
                onApprove={handleApprove}
                onReject={openRejectModal}
                onPreview={setPreviewItem}
                approving={approvingId === item.id}
              />
            ))}
          </div>
        </>
      )}

      {/* ── Rejection modal ── */}
      <Modal
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title="Reject Content"
      >
        {rejectTarget && (
          <>
            <div className="mb-4 p-3 bg-surface-800 rounded-lg">
              <p className="text-sm font-medium text-white">{rejectTarget.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {rejectTarget.teacherName} · {rejectTarget.subject}
              </p>
            </div>

            <form onSubmit={handleSubmit(handleReject)} noValidate className="space-y-4">
              {/*
               * register('reason') passes { name:'reason', ref, onChange, onBlur }.
               * Textarea now uses forwardRef so `ref` reaches the real <textarea>
               * and RHF can auto-focus it when reason is empty on submit.
               */}
              <Textarea
                label="Rejection Reason *"
                placeholder="Provide a clear, constructive reason for rejection…"
                error={errors.reason?.message}
                {...register('reason')}
              />
              <div className="flex gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setRejectTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="danger"
                  className="flex-1"
                  loading={rejecting}
                >
                  Reject
                </Button>
              </div>
            </form>
          </>
        )}
      </Modal>

      {/* ── Preview modal ── */}
      <Modal
        open={!!previewItem}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title ?? 'Preview'}
      >
        {previewItem && (
          <div className="space-y-3">
            <div className="relative rounded-lg overflow-hidden bg-surface-900 aspect-video">
              <Image
                src={previewItem.fileUrl}
                alt={previewItem.title}
                fill
                className="object-contain"
                unoptimized
              />
            </div>
            <div className="space-y-1.5 text-sm">
              <p className="flex gap-2 text-slate-400">
                <BookOpen className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                {previewItem.subject}
              </p>
              <p className="flex gap-2 text-slate-400">
                <User className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                {previewItem.teacherName}
              </p>
              <p className="flex gap-2 text-slate-400">
                <Clock className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                {formatDateShort(previewItem.startTime)} → {formatDateShort(previewItem.endTime)}
              </p>
            </div>
            {previewItem.description && (
              <p className="text-xs text-slate-500 border-t border-surface-700 pt-3">
                {previewItem.description}
              </p>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}

// ─── PendingCard ──────────────────────────────────────────────────────────────

function PendingCard({ item, onApprove, onReject, onPreview, approving }) {
  const schedStatus = getScheduleStatus(item.startTime, item.endTime);
  const scheduleCfg = scheduleStatusConfig[schedStatus];

  return (
    <article className="bg-surface-850 border border-surface-700/60 rounded-xl overflow-hidden transition-all duration-200 hover:border-surface-600 hover:shadow-card-hover group flex flex-col">
      {/* Thumbnail */}
      <div
        className="relative h-36 bg-surface-900 overflow-hidden cursor-pointer"
        role="button"
        tabIndex={0}
        aria-label={`Preview ${item.title}`}
        onClick={() => onPreview(item)}
        onKeyDown={(e) => e.key === 'Enter' && onPreview(item)}
      >
        <Image
          src={item.fileUrl || `https://picsum.photos/seed/${item.id}/800/400`}
          alt={item.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-900/80 to-transparent" />
        <div className="absolute top-3 left-3">
          <Badge variant={schedStatus}>{scheduleCfg.label}</Badge>
        </div>
        <div className="absolute bottom-2 right-2 bg-surface-900/80 rounded-lg px-2 py-1">
          <span className="text-xs text-brand-400 flex items-center gap-1">
            <Eye className="w-3 h-3" aria-hidden="true" /> Preview
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col">
        <h4 className="font-display font-semibold text-white text-sm mb-1 line-clamp-1">
          {item.title}
        </h4>
        <div className="flex items-center gap-3 text-xs text-slate-500 mb-1">
          <span className="flex items-center gap-1">
            <BookOpen className="w-3 h-3" aria-hidden="true" />{item.subject}
          </span>
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" aria-hidden="true" />
            {item.teacherName?.split(' ').at(-1)}
          </span>
        </div>
        <p className="flex items-center gap-1 text-xs text-slate-600 mb-4">
          <Clock className="w-3 h-3" aria-hidden="true" />
          {formatDateShort(item.startTime)}
        </p>

        <div className="flex gap-2 mt-auto">
          <Button
            variant="danger"
            size="sm"
            icon={XCircle}
            className="flex-1"
            onClick={() => onReject(item)}
          >
            Reject
          </Button>
          <Button
            variant="success"
            size="sm"
            icon={CheckCircle}
            className="flex-1"
            loading={approving}
            onClick={() => onApprove(item.id)}
          >
            Approve
          </Button>
        </div>
      </div>
    </article>
  );
}

'use client';

/**
 * All Content Page  –  /principal/all-content
 *
 * ─── Fix: forwardRef warning ──────────────────────────────────────────────────
 * The rejection modal used:
 *   <Textarea {...register('reason')} />
 *
 * Same root cause as pending/page.jsx: register() passes `ref` which was
 * silently dropped.  Textarea now uses React.forwardRef() in Input.jsx so
 * the ref reaches the underlying <textarea> DOM node.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useMemo, useCallback } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { Files, Search, Eye, CheckCircle, XCircle } from 'lucide-react';
import { getAllContent }                  from '@/services/content.service';
import { approveContent, rejectContent } from '@/services/approval.service';
import { useAsync, useMutation }         from '@/hooks/useAsync';
import { useForm }                       from 'react-hook-form';
import { zodResolver }                   from '@hookform/resolvers/zod';
import { rejectSchema }                  from '@/utils/validators';
import DashboardLayout                   from '@/components/layout/DashboardLayout';
import ContentTable                      from '@/components/content/ContentTable';
import { EmptyState, Modal, Badge }      from '@/components/ui';
import Button                            from '@/components/ui/Button';
import { Textarea }                      from '@/components/ui/Input';
import {
  formatDate,
  getScheduleStatus,
  approvalStatusConfig,
  scheduleStatusConfig,
} from '@/utils/helpers';

const STATUS_OPTIONS = ['all', 'pending', 'approved', 'rejected'];

export default function AllContentPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search,       setSearch]       = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [previewItem,  setPreviewItem]  = useState(null);
  const [approvingId,  setApprovingId]  = useState(null);

  const {
    data: content,
    loading,
    execute: reload,
  } = useAsync(getAllContent, [], { immediate: true });

  const { mutate: approve }                    = useMutation(approveContent);
  const { mutate: reject, loading: rejecting } = useMutation(rejectContent);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset: resetForm,
  } = useForm({ resolver: zodResolver(rejectSchema) });

  // ── Filtering ──────────────────────────────────────────────────────────────

  const filtered = useMemo(() => {
    if (!content) return [];
    let items = content;
    if (statusFilter !== 'all') items = items.filter((c) => c.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (c) =>
          c.title.toLowerCase().includes(q)       ||
          c.subject.toLowerCase().includes(q)     ||
          c.teacherName.toLowerCase().includes(q),
      );
    }
    return items;
  }, [content, statusFilter, search]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleApprove = useCallback(async (id) => {
    setApprovingId(id);
    try {
      await approve(id);
      toast.success('Content approved!');
      await reload();
    } catch (err) {
      toast.error(err?.message ?? 'Failed to approve.');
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
      toast.error(err?.message ?? 'Failed to reject.');
    }
  }, [reject, rejectTarget, reload]);

  const renderActions = useCallback((item) => (
    <>
      <Button
        variant="ghost"
        size="sm"
        icon={Eye}
        aria-label={`Preview ${item.title}`}
        onClick={() => setPreviewItem(item)}
      >
        View
      </Button>
      {item.status === 'pending' && (
        <>
          <Button
            variant="success"
            size="sm"
            icon={CheckCircle}
            loading={approvingId === item.id}
            onClick={() => handleApprove(item.id)}
          >
            Approve
          </Button>
          <Button
            variant="danger"
            size="sm"
            icon={XCircle}
            onClick={() => openRejectModal(item)}
          >
            Reject
          </Button>
        </>
      )}
    </>
  ), [handleApprove, openRejectModal, approvingId]);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <DashboardLayout
      title="All Content"
      subtitle="Manage and review all submitted educational content."
    >
      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" aria-hidden="true" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, subject, or teacher…"
            aria-label="Search content"
            className="w-full bg-surface-800 border border-surface-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
          />
        </div>

        <div role="tablist" aria-label="Filter by status" className="flex gap-1 p-1 bg-surface-800 border border-surface-700 rounded-lg flex-shrink-0">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={statusFilter === s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all capitalize ${
                statusFilter === s
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-surface-700'
              }`}
            >
              {s}
              {content && s !== 'all' && (
                <span className="ml-1.5 opacity-60">
                  ({content.filter((c) => c.status === s).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {!loading && (
        <p className="text-xs text-slate-500 mb-3">
          Showing {filtered.length} of {content?.length ?? 0} items
        </p>
      )}

      <ContentTable
        items={filtered}
        loading={loading}
        actions={renderActions}
        emptyState={
          <EmptyState
            icon={Files}
            title="No content found"
            description="Try adjusting your search or filters."
          />
        }
      />

      {/* Rejection modal */}
      <Modal open={!!rejectTarget} onClose={() => setRejectTarget(null)} title="Reject Content">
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
               * forwardRef on Textarea ensures this ref reaches the real DOM
               * node — RHF will auto-focus textarea when reason is missing.
               */}
              <Textarea
                label="Rejection Reason *"
                placeholder="Provide a clear, constructive reason…"
                error={errors.reason?.message}
                {...register('reason')}
              />
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setRejectTarget(null)}>Cancel</Button>
                <Button type="submit" variant="danger" className="flex-1" loading={rejecting}>Reject</Button>
              </div>
            </form>
          </>
        )}
      </Modal>

      {/* Preview modal */}
      <Modal open={!!previewItem} onClose={() => setPreviewItem(null)} title={previewItem?.title ?? 'Preview'}>
        {previewItem && (
          <div className="space-y-3">
            <div className="relative rounded-lg overflow-hidden bg-surface-900 aspect-video">
              <Image src={previewItem.fileUrl} alt={previewItem.title} fill className="object-contain" unoptimized />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                ['Subject',  previewItem.subject],
                ['Teacher',  previewItem.teacherName],
                ['Approval', <Badge key="a" variant={previewItem.status}>{approvalStatusConfig[previewItem.status]?.label}</Badge>],
                ['Live',     <Badge key="l" variant={getScheduleStatus(previewItem.startTime, previewItem.endTime)}>{scheduleStatusConfig[getScheduleStatus(previewItem.startTime, previewItem.endTime)]?.label}</Badge>],
                ['Start',    formatDate(previewItem.startTime)],
                ['End',      formatDate(previewItem.endTime)],
              ].map(([k, v]) => (
                <div key={k} className="bg-surface-800 rounded-lg p-2">
                  <p className="text-slate-500 mb-0.5">{k}</p>
                  <div className="text-white font-medium">{v}</div>
                </div>
              ))}
            </div>
            {previewItem.description && (
              <p className="text-xs text-slate-400 border-t border-surface-700 pt-3">{previewItem.description}</p>
            )}
            {previewItem.rejectionReason && (
              <div className="p-3 bg-red-400/5 border border-red-400/15 rounded-lg">
                <p className="text-xs text-red-400">
                  <span className="font-semibold">Rejection reason: </span>{previewItem.rejectionReason}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}

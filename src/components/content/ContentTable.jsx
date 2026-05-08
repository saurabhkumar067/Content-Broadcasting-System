'use client';

import Image from 'next/image';
import { Badge, Skeleton } from '@/components/ui';
import { formatDateShort, getScheduleStatus, scheduleStatusConfig, approvalStatusConfig, truncate } from '@/utils/helpers';
import { BookOpen, User, Clock } from 'lucide-react';

export function ContentTableRow({ content, actions }) {
  const approvalCfg = approvalStatusConfig[content.status] || approvalStatusConfig.pending;
  const schedStatus = getScheduleStatus(content.startTime, content.endTime);
  const scheduleCfg = scheduleStatusConfig[schedStatus];

  return (
    <tr className="border-b border-surface-700/40 hover:bg-surface-800/40 transition-colors group">
      {/* Preview + Title */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-surface-700">
            <Image
              src={content.fileUrl || `https://picsum.photos/seed/${content.id}/100/80`}
              alt={content.title}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate max-w-[200px]">{content.title}</p>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <BookOpen className="w-3 h-3" /> {content.subject}
            </p>
          </div>
        </div>
      </td>

      {/* Teacher */}
      <td className="px-4 py-3 hidden md:table-cell">
        <span className="text-sm text-slate-400 flex items-center gap-1">
          <User className="w-3 h-3" />
          {content.teacherName}
        </span>
      </td>

      {/* Schedule */}
      <td className="px-4 py-3 hidden lg:table-cell">
        <div className="text-xs text-slate-400 space-y-0.5">
          <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatDateShort(content.startTime)}</div>
          <div className="text-slate-600">→ {formatDateShort(content.endTime)}</div>
        </div>
      </td>

      {/* Approval status */}
      <td className="px-4 py-3">
        <Badge variant={content.status}>{approvalCfg.label}</Badge>
      </td>

      {/* Schedule status */}
      <td className="px-4 py-3 hidden sm:table-cell">
        <Badge variant={schedStatus}>{scheduleCfg.label}</Badge>
      </td>

      {/* Actions */}
      {actions && (
        <td className="px-4 py-3">
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {actions}
          </div>
        </td>
      )}
    </tr>
  );
}

export function ContentTableSkeleton({ rows = 5 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="border-b border-surface-700/40">
          <td className="px-4 py-3">
            <div className="flex items-center gap-3">
              <Skeleton className="w-12 h-10 rounded-lg" />
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-2.5 w-20" />
              </div>
            </div>
          </td>
          <td className="px-4 py-3 hidden md:table-cell"><Skeleton className="h-3 w-24" /></td>
          <td className="px-4 py-3 hidden lg:table-cell"><Skeleton className="h-3 w-28" /></td>
          <td className="px-4 py-3"><Skeleton className="h-5 w-16 rounded-full" /></td>
          <td className="px-4 py-3 hidden sm:table-cell"><Skeleton className="h-5 w-16 rounded-full" /></td>
        </tr>
      ))}
    </>
  );
}

export default function ContentTable({ items, loading, actions, emptyState }) {
  return (
    <div className="bg-surface-850 border border-surface-700/60 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-surface-700/60 bg-surface-900/40">
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Content</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider hidden md:table-cell">Teacher</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider hidden lg:table-cell">Schedule</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider hidden sm:table-cell">Schedule</th>
              {actions && <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <ContentTableSkeleton />
            ) : items?.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12 text-slate-500 text-sm">
                  {emptyState || 'No content found.'}
                </td>
              </tr>
            ) : (
              items?.map((item) => (
                <ContentTableRow key={item.id} content={item} actions={actions?.(item)} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

'use client';

import Image from 'next/image';
import { Badge } from '@/components/ui';
import { formatDateShort, getScheduleStatus, scheduleStatusConfig, approvalStatusConfig } from '@/utils/helpers';
import { Clock, BookOpen, User } from 'lucide-react';

export default function ContentCard({ content, actions, compact = false }) {
  const approvalCfg  = approvalStatusConfig[content.status]  || approvalStatusConfig.pending;
  const scheduleCfg  = scheduleStatusConfig[getScheduleStatus(content.startTime, content.endTime)];

  return (
    <div className="bg-surface-850 border border-surface-700/60 rounded-xl overflow-hidden transition-all duration-200 hover:border-surface-600 hover:shadow-card-hover group">
      {/* Preview image */}
      <div className="relative h-40 bg-surface-900 overflow-hidden">
        <Image
          src={content.fileUrl || `https://picsum.photos/seed/${content.id}/800/400`}
          alt={content.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-900/80 to-transparent" />
        {/* Status badges overlay */}
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          <Badge variant={content.status}>{approvalCfg.label}</Badge>
          <Badge variant={getScheduleStatus(content.startTime, content.endTime)}>
            {scheduleCfg.label}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h4 className="font-display font-semibold text-white text-sm mb-1 line-clamp-1">
          {content.title}
        </h4>

        <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
          <span className="flex items-center gap-1">
            <BookOpen className="w-3 h-3" />
            {content.subject}
          </span>
          {content.teacherName && (
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" />
              {content.teacherName}
            </span>
          )}
        </div>

        {!compact && (
          <div className="flex items-start gap-1 text-xs text-slate-500 mb-3">
            <Clock className="w-3 h-3 mt-0.5 flex-shrink-0" />
            <span>{formatDateShort(content.startTime)} → {formatDateShort(content.endTime)}</span>
          </div>
        )}

        {content.status === 'rejected' && content.rejectionReason && (
          <div className="mt-2 p-2.5 bg-red-400/5 border border-red-400/15 rounded-lg">
            <p className="text-xs text-red-400/80 line-clamp-2">
              <span className="font-medium">Reason: </span>{content.rejectionReason}
            </p>
          </div>
        )}

        {actions && <div className="mt-3 pt-3 border-t border-surface-700/50">{actions}</div>}
      </div>
    </div>
  );
}

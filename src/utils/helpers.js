import { format, formatDistanceToNow, isAfter, isBefore, parseISO } from 'date-fns';

export const formatDate = (iso) => {
  if (!iso) return '—';
  try { return format(parseISO(iso), 'dd MMM yyyy, hh:mm a'); }
  catch { return '—'; }
};

export const formatDateShort = (iso) => {
  if (!iso) return '—';
  try { return format(parseISO(iso), 'dd MMM, hh:mm a'); }
  catch { return '—'; }
};

export const timeAgo = (iso) => {
  if (!iso) return '—';
  try { return formatDistanceToNow(parseISO(iso), { addSuffix: true }); }
  catch { return '—'; }
};

export const getScheduleStatus = (startTime, endTime) => {
  if (!startTime || !endTime) return 'unknown';
  const now   = new Date();
  const start = parseISO(startTime);
  const end   = parseISO(endTime);

  if (isBefore(now, start)) return 'scheduled';
  if (isAfter(now, end))    return 'expired';
  return 'active';
};

export const scheduleStatusConfig = {
  scheduled: { label: 'Scheduled', color: 'text-blue-400',  bg: 'bg-blue-400/10',   dot: 'bg-blue-400'   },
  active:    { label: 'Active',    color: 'text-green-400', bg: 'bg-green-400/10',  dot: 'bg-green-400'  },
  expired:   { label: 'Expired',   color: 'text-slate-400', bg: 'bg-slate-400/10',  dot: 'bg-slate-400'  },
  unknown:   { label: 'Unknown',   color: 'text-slate-400', bg: 'bg-slate-400/10',  dot: 'bg-slate-400'  },
};

export const approvalStatusConfig = {
  pending:  { label: 'Pending',  color: 'text-amber-400',  bg: 'bg-amber-400/10',  dot: 'bg-amber-400'  },
  approved: { label: 'Approved', color: 'text-green-400',  bg: 'bg-green-400/10',  dot: 'bg-green-400'  },
  rejected: { label: 'Rejected', color: 'text-red-400',    bg: 'bg-red-400/10',    dot: 'bg-red-400'    },
};

export const formatFileSize = (bytes) => {
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const truncate = (str, max = 60) =>
  str && str.length > max ? `${str.slice(0, max)}…` : str;

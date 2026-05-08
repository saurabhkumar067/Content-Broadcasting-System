'use client';

import { useState, useMemo } from 'react';
import { useRouter }  from 'next/navigation';
import { FileText, Upload, Search, Filter } from 'lucide-react';
import { useAuth }             from '@/context/AuthContext';
import { getContentByTeacher } from '@/services/content.service';
import { useAsync }            from '@/hooks/useAsync';
import DashboardLayout         from '@/components/layout/DashboardLayout';
import { EmptyState, SkeletonCard } from '@/components/ui';
import ContentCard             from '@/components/content/ContentCard';
import Button                  from '@/components/ui/Button';
import { Badge }               from '@/components/ui';
import { approvalStatusConfig, getScheduleStatus, scheduleStatusConfig } from '@/utils/helpers';

const STATUS_FILTERS = ['all', 'pending', 'approved', 'rejected'];

export default function MyContentPage() {
  const { user } = useAuth();
  const router   = useRouter();

  const [statusFilter, setStatusFilter] = useState('all');
  const [search,       setSearch]       = useState('');

  const { data: content, loading } = useAsync(
    () => getContentByTeacher(user?.id),
    [user?.id],
    { immediate: !!user?.id }
  );

  const filtered = useMemo(() => {
    if (!content) return [];
    let items = content;
    if (statusFilter !== 'all') items = items.filter((c) => c.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (c) => c.title.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q)
      );
    }
    return items;
  }, [content, statusFilter, search]);

  return (
    <DashboardLayout
      title="My Content"
      subtitle="All your uploaded content and their approval status."
      action={
        <Button icon={Upload} onClick={() => router.push('/teacher/upload')}>
          Upload New
        </Button>
      }
    >
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or subject…"
            className="w-full bg-surface-800 border border-surface-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500"
          />
        </div>

        {/* Status tabs */}
        <div className="flex gap-1 p-1 bg-surface-800 border border-surface-700 rounded-lg">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all capitalize ${
                statusFilter === s
                  ? 'bg-brand-500 text-white'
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

      {/* Content grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={search || statusFilter !== 'all' ? 'No matching content' : 'No content yet'}
          description={
            search || statusFilter !== 'all'
              ? 'Try adjusting your search or filter criteria.'
              : 'Upload your first educational content to get started.'
          }
          action={
            !search && statusFilter === 'all' && (
              <Button icon={Upload} onClick={() => router.push('/teacher/upload')}>
                Upload Content
              </Button>
            )
          }
        />
      ) : (
        <>
          <p className="text-xs text-slate-500 mb-4">{filtered.length} item{filtered.length !== 1 ? 's' : ''}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((item) => (
              <ContentCard key={item.id} content={item} />
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

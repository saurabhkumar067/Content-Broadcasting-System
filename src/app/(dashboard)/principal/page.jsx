'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Files, Clock, CheckCircle, XCircle,
  LayoutDashboard, ChevronRight, ArrowRight,
} from 'lucide-react';
import { useAuth }          from '@/context/AuthContext';
import { getContentStats, getPendingContent, getAllContent } from '@/services/content.service';
import { useAsync }         from '@/hooks/useAsync';
import DashboardLayout      from '@/components/layout/DashboardLayout';
import { StatCard, SkeletonCard, Card, Badge } from '@/components/ui';
import ContentCard          from '@/components/content/ContentCard';
import Button               from '@/components/ui/Button';

export default function PrincipalDashboard() {
  const { user } = useAuth();
  const router   = useRouter();

  // Redirect teachers
  useEffect(() => {
    if (user?.role === 'teacher') router.replace('/teacher');
  }, [user, router]);

  const { data: stats,   loading: statsLoading }   = useAsync(() => getContentStats(null), [], { immediate: true });
  const { data: pending, loading: pendingLoading }  = useAsync(getPendingContent, [],        { immediate: true });

  const recentPending = pending?.slice(0, 3) || [];

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name?.split(' ')[1] || user?.name}`}
      subtitle="Review pending content and manage broadcasts across all teachers."
      action={
        <Button icon={ChevronRight} onClick={() => router.push('/principal/pending')}>
          Review Pending
        </Button>
      }
    >
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Content" value={stats?.total}    icon={LayoutDashboard} color="brand" loading={statsLoading} />
        <StatCard label="Pending"       value={stats?.pending}  icon={Clock}           color="amber" loading={statsLoading} />
        <StatCard label="Approved"      value={stats?.approved} icon={CheckCircle}     color="green" loading={statsLoading} />
        <StatCard label="Rejected"      value={stats?.rejected} icon={XCircle}         color="red"   loading={statsLoading} />
      </div>

      {/* Pending queue preview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display font-semibold text-white text-base">Pending Approvals</h2>
            {!pendingLoading && (
              <p className="text-xs text-slate-500 mt-0.5">
                {pending?.length || 0} item{pending?.length !== 1 ? 's' : ''} awaiting review
              </p>
            )}
          </div>
          <Link href="/principal/pending" className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pendingLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : recentPending.length === 0 ? (
          <Card className="text-center py-10">
            <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-3" />
            <p className="font-display font-semibold text-white text-sm">All caught up!</p>
            <p className="text-xs text-slate-500 mt-1">No content is pending approval right now.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentPending.map((item) => (
              <ContentCard key={item.id} content={item} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

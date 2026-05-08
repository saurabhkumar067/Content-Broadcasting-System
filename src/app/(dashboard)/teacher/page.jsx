'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Upload, FileText, Clock, CheckCircle, XCircle, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getContentStats, getContentByTeacher } from '@/services/content.service';
import { useAsync } from '@/hooks/useAsync';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { StatCard, SkeletonCard, EmptyState } from '@/components/ui';
import ContentCard from '@/components/content/ContentCard';
import Button from '@/components/ui/Button';
import { Badge } from '@/components/ui';
import { timeAgo } from '@/utils/helpers';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  // Redirect principals
  useEffect(() => {
    if (user?.role === 'principal') router.replace('/principal');
  }, [user, router]);

  const { data: stats, loading: statsLoading } = useAsync(
    () => getContentStats(user?.id),
    [user?.id],
    { immediate: !!user?.id }
  );

  const { data: recentContent, loading: contentLoading } = useAsync(
    () => getContentByTeacher(user?.id),
    [user?.id],
    { immediate: !!user?.id }
  );

  const recent = recentContent?.slice(0, 3) || [];

  return (
    <DashboardLayout
      title={`Good ${getGreeting()}, ${user?.name?.split(' ')[1] || user?.name}!`}
      subtitle="Here's what's happening with your content today."
      action={
        <Button icon={Upload} onClick={() => router.push('/teacher/upload')}>
          Upload Content
        </Button>
      }
    >
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Uploads" value={stats?.total}   icon={LayoutDashboard} color="brand" loading={statsLoading} />
        <StatCard label="Pending"       value={stats?.pending}  icon={Clock}           color="amber" loading={statsLoading} />
        <StatCard label="Approved"      value={stats?.approved} icon={CheckCircle}     color="green" loading={statsLoading} />
        <StatCard label="Rejected"      value={stats?.rejected} icon={XCircle}         color="red"   loading={statsLoading} />
      </div>

      {/* Recent content */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-white text-base">Recent Uploads</h2>
          <Link href="/teacher/my-content" className="text-xs text-brand-400 hover:text-brand-300 transition-colors">
            View all →
          </Link>
        </div>

        {contentLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : recent.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No content yet"
            description="Start by uploading your first educational content."
            action={
              <Button icon={Upload} onClick={() => router.push('/teacher/upload')}>
                Upload your first content
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recent.map((item) => (
              <ContentCard key={item.id} content={item} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

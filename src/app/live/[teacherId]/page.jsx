'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams }      from 'next/navigation';
import Image              from 'next/image';
import {
  Radio, RefreshCw, BookOpen, Clock, User,
  WifiOff, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { getLiveContent } from '@/services/content.service';
import { MOCK_USERS }     from '@/lib/mockData';
import { formatDateShort } from '@/utils/helpers';

const POLL_INTERVAL_MS = 30_000;

export default function LivePage() {
  const { teacherId } = useParams();

  const [content,    setContent]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [activeIdx,  setActiveIdx]  = useState(0);
  const [lastFetch,  setLastFetch]  = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [secAgo,     setSecAgo]     = useState(0);

  const teacher = MOCK_USERS.find((u) => u.id === teacherId);

  /* ── Fetch ─────────────────────────────────────────────────────── */
  const fetchContent = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else        setLoading(true);
    setError(null);
    try {
      const data = await getLiveContent(teacherId);
      setContent(data);
      setLastFetch(Date.now());
      setSecAgo(0);
      setActiveIdx((i) => (data.length && i >= data.length ? 0 : i));
    } catch (err) {
      setError(err.message || 'Failed to load content.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [teacherId]);

  useEffect(() => { fetchContent(); }, [fetchContent]);

  /* Auto-poll */
  useEffect(() => {
    const timer = setInterval(() => fetchContent(true), POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [fetchContent]);

  /* "N seconds ago" ticker */
  useEffect(() => {
    if (!lastFetch) return;
    const t = setInterval(() => setSecAgo(Math.floor((Date.now() - lastFetch) / 1000)), 1000);
    return () => clearInterval(t);
  }, [lastFetch]);

  /* Auto-rotate slides */
  useEffect(() => {
    if (content.length < 2) return;
    const dur = (content[activeIdx]?.rotationDuration ?? 20) * 1000;
    const t   = setTimeout(() => setActiveIdx((i) => (i + 1) % content.length), dur);
    return () => clearTimeout(t);
  }, [content, activeIdx]);

  const prev = () => setActiveIdx((i) => (i - 1 + content.length) % content.length);
  const next = () => setActiveIdx((i) => (i + 1) % content.length);

  const activeItem = content[activeIdx];

  return (
    <div className="min-h-screen bg-surface-950 text-white flex flex-col">
      {/* ── Top bar ──────────────────────────────────────────────────── */}
      <header className="border-b border-surface-800 bg-surface-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-brand-500 rounded-lg flex items-center justify-center shadow-brand">
              <Radio className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-display font-bold text-sm">BroadcastEd</span>
          </div>

          {/* Live badge + teacher */}
          <div className="flex items-center gap-3 flex-1 justify-center min-w-0">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              LIVE
            </span>
            {teacher && (
              <span className="hidden sm:flex items-center gap-1 text-xs text-slate-400 min-w-0 truncate">
                <User className="w-3 h-3 flex-shrink-0" />
                {teacher.name}
              </span>
            )}
          </div>

          {/* Refresh button */}
          <button
            onClick={() => fetchContent(true)}
            disabled={refreshing}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-white transition-colors px-2.5 py-1.5 rounded-lg hover:bg-surface-800 disabled:opacity-40"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">
              {lastFetch ? `${secAgo}s ago` : 'Refresh'}
            </span>
          </button>
        </div>
      </header>

      {/* ── Main ─────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8">
        {loading  && <LoadingSkeleton />}
        {!loading && error             && <ErrorState  message={error} onRetry={() => fetchContent()} />}
        {!loading && !error && content.length === 0 && <EmptyBroadcast teacher={teacher} />}

        {!loading && !error && content.length > 0 && (
          <div className="animate-fade-in space-y-6">
            {/* Active slide */}
            {activeItem && (
              <div>
                <div className="relative rounded-2xl overflow-hidden bg-surface-900 aspect-video shadow-2xl ring-1 ring-surface-700/40">
                  <Image
                    key={activeItem.id}
                    src={activeItem.fileUrl}
                    alt={activeItem.title}
                    fill
                    className="object-contain animate-fade-in"
                    priority
                    unoptimized
                  />
                  {/* Bottom overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 pt-10">
                    <div className="flex items-end justify-between gap-4">
                      <div className="min-w-0">
                        <h1 className="font-display font-bold text-white text-lg sm:text-xl leading-tight mb-1 drop-shadow">
                          {activeItem.title}
                        </h1>
                        <div className="flex items-center gap-4 text-xs text-white/70">
                          <span className="flex items-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            {activeItem.subject}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Until {formatDateShort(activeItem.endTime)}
                          </span>
                        </div>
                      </div>
                      {content.length > 1 && (
                        <span className="text-xs text-white/50 flex-shrink-0 bg-black/30 px-2 py-1 rounded-full">
                          {activeIdx + 1}/{content.length}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <ProgressBar
                  key={`${activeItem.id}-${activeIdx}`}
                  duration={activeItem.rotationDuration ?? 20}
                />
              </div>
            )}

            {/* Slide nav */}
            {content.length > 1 && (
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={prev}
                  className="w-9 h-9 rounded-full bg-surface-800 hover:bg-surface-700 flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-400" />
                </button>

                <div className="flex gap-1.5">
                  {content.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveIdx(i)}
                      className={`rounded-full transition-all duration-300 ${
                        i === activeIdx
                          ? 'w-6 h-2 bg-brand-500'
                          : 'w-2 h-2 bg-surface-600 hover:bg-surface-500'
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={next}
                  className="w-9 h-9 rounded-full bg-surface-800 hover:bg-surface-700 flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            )}

            {/* Thumbnails */}
            {content.length > 1 && (
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-widest mb-3">
                  All Live Content ({content.length})
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {content.map((item, i) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveIdx(i)}
                      className={`relative rounded-xl overflow-hidden aspect-video transition-all ${
                        i === activeIdx
                          ? 'ring-2 ring-brand-500 shadow-brand'
                          : 'ring-1 ring-surface-700/60 hover:ring-surface-500 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <Image
                        src={item.fileUrl}
                        alt={item.title}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <p className="absolute bottom-1.5 left-2 right-2 text-white text-xs font-medium truncate">
                        {item.title}
                      </p>
                      {i === activeIdx && (
                        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

/* ── Sub-components ──────────────────────────────────────────────────────── */

function ProgressBar({ duration }) {
  return (
    <div className="mt-2 h-0.5 bg-surface-800 rounded-full overflow-hidden">
      <div
        className="h-full bg-brand-500 rounded-full"
        style={{
          animation: `progressShrink ${duration}s linear forwards`,
        }}
      />
      <style>{`
        @keyframes progressShrink {
          from { width: 100%; }
          to   { width: 0%; }
        }
      `}</style>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="rounded-2xl bg-surface-800 aspect-video" />
      <div className="space-y-2 px-1">
        <div className="h-5 bg-surface-800 rounded w-1/2" />
        <div className="h-3 bg-surface-800 rounded w-1/3" />
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mb-4">
        <WifiOff className="w-8 h-8 text-red-400" />
      </div>
      <h3 className="font-display font-semibold text-white text-base mb-1">Connection Error</h3>
      <p className="text-sm text-slate-500 mb-5">{message}</p>
      <button
        onClick={onRetry}
        className="flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-sm rounded-xl transition-colors font-medium"
      >
        <RefreshCw className="w-4 h-4" /> Try again
      </button>
    </div>
  );
}

function EmptyBroadcast({ teacher }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 rounded-full bg-brand-500/10 animate-pulse-soft" />
        <div className="absolute inset-3 rounded-full bg-brand-500/15" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Radio className="w-9 h-9 text-brand-400/50" />
        </div>
      </div>
      <h2 className="font-display font-bold text-white text-xl mb-2">No content available</h2>
      <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
        {teacher
          ? `${teacher.name} hasn't started broadcasting yet. Check back soon.`
          : 'No active content is being broadcast at this time.'}
      </p>
      <p className="text-xs text-slate-600 mt-6 flex items-center gap-1.5">
        <RefreshCw className="w-3 h-3" /> Auto-refreshes every 30 seconds
      </p>
    </div>
  );
}

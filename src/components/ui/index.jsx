import { cn } from '@/lib/utils';

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={cn(
        'bg-surface-850 border border-surface-700/60 rounded-xl p-5 transition-all duration-200',
        hover && 'hover:border-surface-600 hover:shadow-card-hover cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return <div className={cn('flex items-center justify-between mb-4', className)}>{children}</div>;
}

export function CardTitle({ children, className = '' }) {
  return <h3 className={cn('font-display text-base font-semibold text-white', className)}>{children}</h3>;
}

// ─── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default:  'bg-surface-700 text-slate-300',
    pending:  'bg-amber-400/10  text-amber-400  border border-amber-400/20',
    approved: 'bg-green-400/10  text-green-400  border border-green-400/20',
    rejected: 'bg-red-400/10    text-red-400    border border-red-400/20',
    active:   'bg-green-400/10  text-green-400  border border-green-400/20',
    scheduled:'bg-blue-400/10   text-blue-400   border border-blue-400/20',
    expired:  'bg-slate-700/30  text-slate-400  border border-slate-700',
    brand:    'bg-brand-500/10  text-brand-400  border border-brand-500/20',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
        variants[variant] || variants.default,
        className
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full',
        variant === 'pending'   ? 'bg-amber-400' :
        variant === 'approved'  ? 'bg-green-400' :
        variant === 'rejected'  ? 'bg-red-400'   :
        variant === 'active'    ? 'bg-green-400 animate-pulse' :
        variant === 'scheduled' ? 'bg-blue-400'  :
        'bg-slate-500'
      )} />
      {children}
    </span>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
export function Skeleton({ className = '' }) {
  return (
    <div
      className={cn(
        'rounded-lg bg-gradient-to-r from-surface-800 via-surface-700 to-surface-800 bg-[length:200%_100%] animate-shimmer',
        className
      )}
    />
  );
}

export function SkeletonCard() {
  return (
    <Card>
      <div className="space-y-3">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-20 w-full" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </div>
    </Card>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
export function StatCard({ label, value, icon: Icon, color = 'brand', loading = false }) {
  const colors = {
    brand:  { bg: 'bg-brand-500/10',  text: 'text-brand-400',  icon: 'text-brand-400'  },
    amber:  { bg: 'bg-amber-400/10',  text: 'text-amber-400',  icon: 'text-amber-400'  },
    green:  { bg: 'bg-green-400/10',  text: 'text-green-400',  icon: 'text-green-400'  },
    red:    { bg: 'bg-red-400/10',    text: 'text-red-400',    icon: 'text-red-400'    },
  };
  const c = colors[color] || colors.brand;

  return (
    <Card className="animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-widest mb-1">{label}</p>
          {loading ? (
            <Skeleton className="h-8 w-16 mt-1" />
          ) : (
            <p className={cn('text-3xl font-display font-bold', c.text)}>{value ?? 0}</p>
          )}
        </div>
        <div className={cn('p-3 rounded-xl', c.bg)}>
          <Icon className={cn('w-6 h-6', c.icon)} />
        </div>
      </div>
    </Card>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-surface-800 flex items-center justify-center mb-4">
          <Icon className="w-8 h-8 text-slate-500" />
        </div>
      )}
      <h3 className="font-display font-semibold text-white text-base mb-1">{title}</h3>
      {description && <p className="text-sm text-slate-500 max-w-sm mb-4">{description}</p>}
      {action}
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-surface-850 border border-surface-700 rounded-2xl shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-700">
          <h3 className="font-display font-semibold text-white">{title}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-700"
          >
            ✕
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

'use client';

export default function DashboardLayout({ title, subtitle, action, children }) {
  return (
    <div className="flex-1 min-h-screen p-6 lg:p-8">
      {/* Page header */}
      {(title || action) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            {title && (
              <h1 className="font-display font-bold text-xl text-white">{title}</h1>
            )}
            {subtitle && (
              <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          {action && <div className="flex-shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

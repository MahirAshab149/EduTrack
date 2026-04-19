'use client';

export function Btn({ children, onClick, variant = 'primary', size = 'md', type = 'button', disabled, className = '' }) {
  const base = 'inline-flex items-center gap-2 font-medium rounded-lg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ';
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2 text-sm', lg: 'px-5 py-2.5 text-sm' };
  const variants = {
    primary:  'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm',
    secondary:'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 shadow-sm',
    danger:   'bg-red-600 hover:bg-red-700 text-white shadow-sm',
    ghost:    'hover:bg-gray-100 text-gray-600',
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={base + sizes[size] + ' ' + variants[variant] + ' ' + className}>
      {children}
    </button>
  );
}

export function Input({ label, error, className = '', ...props }) {
  return (
    <div className={'flex flex-col gap-1 ' + className}>
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <input
        className={'w-full px-3 py-2 text-sm bg-white border rounded-lg outline-none transition-colors ' + (error ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100' : 'border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50')}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function Select({ label, error, children, className = '', ...props }) {
  return (
    <div className={'flex flex-col gap-1 ' + className}>
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <select
        className={'w-full px-3 py-2 text-sm bg-white border rounded-lg outline-none transition-colors ' + (error ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50')}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function Badge({ children, color = 'gray' }) {
  const colors = {
    gray:    'bg-gray-100 text-gray-600',
    indigo:  'bg-indigo-50 text-indigo-700',
    green:   'bg-emerald-50 text-emerald-700',
    red:     'bg-red-50 text-red-700',
    amber:   'bg-amber-50 text-amber-700',
    violet:  'bg-violet-50 text-violet-700',
    blue:    'bg-blue-50 text-blue-700',
    cyan:    'bg-cyan-50 text-cyan-700',
  };
  return (
    <span className={'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ' + (colors[color] || colors.gray)}>
      {children}
    </span>
  );
}

export function Card({ children, className = '' }) {
  return (
    <div className={'bg-white rounded-xl shadow-sm border border-gray-100 ' + className}>
      {children}
    </div>
  );
}

export function StatCard({ label, value, icon, color = 'indigo', loading }) {
  const colors = {
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', ring: 'ring-indigo-100' },
    green:  { bg: 'bg-emerald-50', text: 'text-emerald-600', ring: 'ring-emerald-100' },
    violet: { bg: 'bg-violet-50', text: 'text-violet-600', ring: 'ring-violet-100' },
    amber:  { bg: 'bg-amber-50', text: 'text-amber-600', ring: 'ring-amber-100' },
  };
  const c = colors[color] || colors.indigo;
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
      <div className={'w-12 h-12 rounded-xl flex items-center justify-center ring-1 ' + c.bg + ' ' + c.ring}>
        <span className={'text-xl ' + c.text}>{icon}</span>
      </div>
      <div>
        {loading
          ? <><div className="skeleton h-7 w-16 mb-1" /><div className="skeleton h-4 w-24" /></>
          : <><p className="text-2xl font-bold text-gray-900">{value}</p><p className="text-sm text-gray-500 mt-0.5">{label}</p></>
        }
      </div>
    </div>
  );
}

export function GradeBadge({ grade }) {
  if (!grade) return <span className="text-xs text-gray-400 italic">Pending</span>;
  const color = grade.startsWith('A') ? 'green' : grade.startsWith('B') ? 'indigo' : grade.startsWith('C') ? 'amber' : 'red';
  return <Badge color={color}>{grade}</Badge>;
}

export function EmptyState({ message = 'No data found', sub = '' }) {
  return (
    <div className="text-center py-16">
      <div className="text-4xl mb-3">📭</div>
      <p className="text-gray-600 font-medium">{message}</p>
      {sub && <p className="text-sm text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export function Skeleton({ rows = 5 }) {
  return (
    <div className="space-y-3 p-6">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-4 flex-1" />
          <div className="skeleton h-4 w-20" />
          <div className="skeleton h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function SearchBar({ value, onChange, placeholder = 'Search…' }) {
  return (
    <div className="relative">
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-lg w-64 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition-colors"
      />
    </div>
  );
}

export function Confirm({ open, message, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg width="24" height="24" fill="none" stroke="#ef4444" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <p className="font-semibold text-gray-900 mb-1">Confirm Delete</p>
        <p className="text-sm text-gray-500 mb-6">{message}</p>
        <div className="flex gap-3 justify-center">
          <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
          <Btn variant="danger" onClick={onConfirm}>Delete</Btn>
        </div>
      </div>
    </div>
  );
}

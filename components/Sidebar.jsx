'use client';
import Link      from 'next/link';
import { usePathname } from 'next/navigation';

const nav = [
  { href: '/dashboard',   label: 'Dashboard',   icon: IconDash   },
  { href: '/students',    label: 'Students',     icon: IconUsers  },
  { href: '/courses',     label: 'Courses',      icon: IconBook   },
  { href: '/enrollments', label: 'Enrollments',  icon: IconLink   },
  { href: '/results',     label: 'Results',      icon: IconAward  },
];

function IconDash()  { return <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>; }
function IconUsers() { return <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function IconBook()  { return <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>; }
function IconLink()  { return <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>; }
function IconAward() { return <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>; }

export default function Sidebar({ open, onClose }) {
  const path = usePathname();
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={
          'fixed inset-y-0 left-0 z-30 flex flex-col w-[260px] bg-gray-950 border-r border-white/5 transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ' +
          (open ? 'translate-x-0' : '-translate-x-full')
        }
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 h-[68px] border-b border-white/5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-sm">E</span>
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-none">EduTrack</p>
            <p className="text-gray-500 text-[10px] mt-0.5">Management System</p>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="text-gray-600 text-[10px] font-semibold uppercase tracking-wider px-3 mb-2">Main Menu</p>
          {nav.map(({ href, label, icon: Icon }) => {
            const active = path === href || path.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group ' +
                  (active
                    ? 'bg-indigo-500/15 text-indigo-400'
                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-200')
                }
              >
                <span className={'transition-colors ' + (active ? 'text-indigo-400' : 'text-gray-500 group-hover:text-gray-300')}>
                  <Icon />
                </span>
                {label}
                {active && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="px-4 py-4 border-t border-white/5 shrink-0">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              AD
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-medium truncate">Admin User</p>
              <p className="text-gray-500 text-[10px] truncate">admin@edutrack.com</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

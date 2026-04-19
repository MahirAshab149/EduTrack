'use client';
import { useState, useEffect } from 'react';
import { StatCard, Card, GradeBadge, PageHeader } from '../../components/ui';

export default function DashboardPage() {
  const [students,    setStudents]    = useState([]);
  const [courses,     setCourses]     = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/students').then(r => r.json()),
      fetch('/api/courses').then(r => r.json()),
      fetch('/api/enrollments').then(r => r.json()),
    ]).then(([s, c, e]) => {
      setStudents(s);
      setCourses(c);
      setEnrollments(e);
      setLoading(false);
    });
  }, []);

  const graded = enrollments.filter(e => e.grade);
  const depts  = [...new Set(students.map(s => s.department))];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Welcome back — here's what's happening in EduTrack"
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Students"    value={students.length}    icon="👥" color="indigo" loading={loading} />
        <StatCard label="Total Courses"     value={courses.length}     icon="📚" color="violet" loading={loading} />
        <StatCard label="Total Enrollments" value={enrollments.length} icon="🔗" color="green"  loading={loading} />
        <StatCard label="Departments"        value={depts.length}       icon="🏛️" color="amber"  loading={loading} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent enrollments */}
        <div className="xl:col-span-2">
          <Card>
            <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
              <h2 className="font-semibold text-gray-800 text-sm">Recent Enrollments</h2>
              <span className="text-xs text-gray-400">{enrollments.length} total</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-50">
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">Student</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">Course</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading
                    ? Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i}>
                          <td className="px-6 py-3"><div className="skeleton h-4 w-32" /></td>
                          <td className="px-6 py-3"><div className="skeleton h-4 w-40" /></td>
                          <td className="px-6 py-3"><div className="skeleton h-4 w-12" /></td>
                        </tr>
                      ))
                    : enrollments.slice(0, 8).map(e => (
                        <tr key={e.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-3 font-medium text-gray-800">{e.student?.name}</td>
                          <td className="px-6 py-3 text-gray-500">{e.course?.courseName}</td>
                          <td className="px-6 py-3"><GradeBadge grade={e.grade} /></td>
                        </tr>
                      ))
                  }
                </tbody>
              </table>
              {!loading && enrollments.length === 0 && (
                <p className="text-center text-gray-400 text-sm py-8">No enrollments yet</p>
              )}
            </div>
          </Card>
        </div>

        {/* Side panels */}
        <div className="space-y-6">
          {/* Departments */}
          <Card>
            <div className="px-6 py-4 border-b border-gray-50">
              <h2 className="font-semibold text-gray-800 text-sm">Students by Department</h2>
            </div>
            <div className="p-6 space-y-3">
              {loading
                ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-4 w-full" />)
                : depts.map(dept => {
                    const count = students.filter(s => s.department === dept).length;
                    const pct   = Math.round((count / students.length) * 100);
                    return (
                      <div key={dept}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600 font-medium truncate">{dept}</span>
                          <span className="text-gray-400 ml-2 shrink-0">{count}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: pct + '%' }} />
                        </div>
                      </div>
                    );
                  })
              }
              {!loading && depts.length === 0 && <p className="text-gray-400 text-sm text-center py-4">No data</p>}
            </div>
          </Card>

          {/* Grade distribution */}
          <Card>
            <div className="px-6 py-4 border-b border-gray-50">
              <h2 className="font-semibold text-gray-800 text-sm">Grade Distribution</h2>
            </div>
            <div className="p-6 space-y-2">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-4 w-full" />)
                : (() => {
                    const grades = ['A', 'B', 'C', 'D', 'F'];
                    return grades.map(g => {
                      const count = graded.filter(e => e.grade?.startsWith(g)).length;
                      const pct   = graded.length ? Math.round((count / graded.length) * 100) : 0;
                      const colors = { A: 'bg-emerald-500', B: 'bg-indigo-500', C: 'bg-amber-500', D: 'bg-orange-500', F: 'bg-red-500' };
                      return (
                        <div key={g} className="flex items-center gap-3 text-xs">
                          <span className="w-4 font-bold text-gray-600">{g}</span>
                          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className={'h-full rounded-full ' + (colors[g] || 'bg-gray-400')} style={{ width: pct + '%' }} />
                          </div>
                          <span className="text-gray-400 w-4 text-right">{count}</span>
                        </div>
                      );
                    });
                  })()
              }
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

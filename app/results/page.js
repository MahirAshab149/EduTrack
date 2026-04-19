'use client';
import { useState, useEffect } from 'react';
import Modal from '../../components/Modal';
import { Btn, Select, Card, PageHeader, SearchBar, EmptyState, Skeleton, GradeBadge, Badge } from '../../components/ui';
import { ToastProvider, useToast } from '../../components/Toast';

const GRADES = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F'];

function gradeGPA(g) {
  const map = { 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D': 1.0, 'F': 0.0 };
  return map[g] ?? null;
}

function ResultsInner() {
  const toast = useToast();
  const [enrollments, setEnrollments] = useState([]);
  const [students,    setStudents]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [filterS,     setFilterS]     = useState('');
  const [modal,       setModal]       = useState(null); // enrollment to grade
  const [grade,       setGrade]       = useState('');
  const [saving,      setSaving]      = useState(false);

  const load = async () => {
    setLoading(true);
    const [e, s] = await Promise.all([
      fetch('/api/enrollments').then(r => r.json()),
      fetch('/api/students').then(r => r.json()),
    ]);
    setEnrollments(Array.isArray(e) ? e : []);
    setStudents(Array.isArray(s) ? s : []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const filtered = enrollments.filter(e => {
    const q = search.toLowerCase();
    const m = !q || e.student?.name.toLowerCase().includes(q) || e.course?.courseName.toLowerCase().includes(q);
    const s = !filterS || e.studentId === filterS;
    return m && s;
  });

  async function saveGrade() {
    setSaving(true);
    const res = await fetch('/api/enrollments/' + modal.id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ grade: grade || null }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) { toast(data.error || 'Error', 'error'); return; }
    toast('Grade updated!');
    setModal(null); load();
  }

  // Per-student GPA for summary
  const gpaByStudent = {};
  for (const e of enrollments) {
    if (!e.grade) continue;
    if (!gpaByStudent[e.studentId]) gpaByStudent[e.studentId] = { total: 0, count: 0, name: e.student?.name };
    const gpa = gradeGPA(e.grade);
    if (gpa !== null) { gpaByStudent[e.studentId].total += gpa; gpaByStudent[e.studentId].count++; }
  }

  const selectedStudentGPA = filterS && gpaByStudent[filterS]
    ? (gpaByStudent[filterS].total / gpaByStudent[filterS].count).toFixed(2)
    : null;

  return (
    <div>
      <PageHeader
        title="Results & Grades"
        subtitle="View and manage student academic results"
      />

      {/* GPA Overview */}
      {!loading && Object.keys(gpaByStudent).length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          {Object.entries(gpaByStudent).slice(0, 5).map(([sid, data]) => {
            const avg = (data.total / data.count).toFixed(2);
            const color = avg >= 3.5 ? 'text-emerald-600' : avg >= 2.5 ? 'text-indigo-600' : avg >= 1.5 ? 'text-amber-600' : 'text-red-600';
            return (
              <div
                key={sid}
                className={'bg-white rounded-xl border border-gray-100 shadow-sm p-4 cursor-pointer hover:shadow-md transition-all ' + (filterS === sid ? 'ring-2 ring-indigo-500' : '')}
                onClick={() => setFilterS(filterS === sid ? '' : sid)}
              >
                <p className="text-xs text-gray-500 truncate mb-1">{data.name?.split(' ')[0]}</p>
                <p className={'text-xl font-bold ' + color}>{avg}</p>
                <p className="text-xs text-gray-400">GPA</p>
              </div>
            );
          })}
        </div>
      )}

      <Card>
        <div className="px-6 py-4 border-b border-gray-50 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-3">
            <SearchBar value={search} onChange={setSearch} placeholder="Search results…" />
            <select
              value={filterS}
              onChange={e => setFilterS(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-400 bg-white"
            >
              <option value="">All Students</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            {filterS && <Btn size="sm" variant="ghost" onClick={() => setFilterS('')}>Clear</Btn>}
          </div>
          {selectedStudentGPA && (
            <div className="text-sm font-medium text-gray-600">
              GPA: <span className="text-indigo-600 font-bold">{selectedStudentGPA}</span>
            </div>
          )}
        </div>

        {loading ? <Skeleton rows={6} /> : (
          <div className="overflow-x-auto">
            {filtered.length === 0
              ? <EmptyState message="No results found" sub="Assign grades to enrollments to see them here" />
              : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-50">
                      {['Student', 'Department', 'Course', 'Credits', 'Grade', 'GPA Points', 'Action'].map(h => (
                        <th key={h} className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map(e => {
                      const gpa = e.grade ? gradeGPA(e.grade) : null;
                      return (
                        <tr key={e.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4 font-medium text-gray-900">{e.student?.name}</td>
                          <td className="px-6 py-4"><Badge color="indigo">{e.student?.department}</Badge></td>
                          <td className="px-6 py-4">
                            <p className="text-gray-800">{e.course?.courseName}</p>
                            <p className="text-xs text-gray-400">{e.course?.courseCode}</p>
                          </td>
                          <td className="px-6 py-4 text-gray-500">{e.course?.credits} cr</td>
                          <td className="px-6 py-4"><GradeBadge grade={e.grade} /></td>
                          <td className="px-6 py-4 text-gray-500">{gpa !== null ? gpa.toFixed(1) : '—'}</td>
                          <td className="px-6 py-4">
                            <Btn size="sm" variant="secondary" onClick={() => { setModal(e); setGrade(e.grade || ''); }}>
                              {e.grade ? 'Update' : 'Assign'} Grade
                            </Btn>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )
            }
          </div>
        )}
      </Card>

      {/* Grade Modal */}
      <Modal open={!!modal} onClose={() => setModal(null)} title="Assign / Update Grade" size="sm">
        {modal && (
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg text-sm">
              <p className="font-medium text-gray-800">{modal.student?.name}</p>
              <p className="text-gray-500">{modal.course?.courseName} · {modal.course?.courseCode}</p>
            </div>
            <Select label="Grade" value={grade} onChange={e => setGrade(e.target.value)}>
              <option value="">— No grade / Pending —</option>
              {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
            </Select>
            <div className="flex gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setModal(null)} className="flex-1">Cancel</Btn>
              <Btn onClick={saveGrade} disabled={saving} className="flex-1">{saving ? 'Saving…' : 'Save Grade'}</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function ResultsPage() {
  return <ToastProvider><ResultsInner /></ToastProvider>;
}

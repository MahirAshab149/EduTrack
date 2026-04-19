'use client';
import { useState, useEffect } from 'react';
import Modal from '../../components/Modal';
import { Btn, Select, Badge, Card, PageHeader, SearchBar, Confirm, EmptyState, Skeleton, GradeBadge } from '../../components/ui';
import { ToastProvider, useToast } from '../../components/Toast';

function EnrollmentsInner() {
  const toast = useToast();
  const [enrollments, setEnrollments] = useState([]);
  const [students,    setStudents]    = useState([]);
  const [courses,     setCourses]     = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [filterS,     setFilterS]     = useState('');
  const [modal,       setModal]       = useState(false);
  const [confirm,     setConfirm]     = useState(null);
  const [saving,      setSaving]      = useState(false);
  const [errors,      setErrors]      = useState({});
  const [form, setForm] = useState({ studentId: '', courseId: '' });

  const load = async () => {
    setLoading(true);
    const [e, s, c] = await Promise.all([
      fetch('/api/enrollments').then(r => r.json()),
      fetch('/api/students').then(r => r.json()),
      fetch('/api/courses').then(r => r.json()),
    ]);
    setEnrollments(Array.isArray(e) ? e : []);
    setStudents(Array.isArray(s) ? s : []);
    setCourses(Array.isArray(c) ? c : []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const filtered = enrollments.filter(e => {
    const q = search.toLowerCase();
    const m = !q || e.student?.name.toLowerCase().includes(q) || e.course?.courseName.toLowerCase().includes(q) || e.course?.courseCode.toLowerCase().includes(q);
    const s = !filterS || e.studentId === filterS;
    return m && s;
  });

  function validate() {
    const e = {};
    if (!form.studentId) e.studentId = 'Please select a student';
    if (!form.courseId)  e.courseId  = 'Please select a course';
    return e;
  }

  async function save() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    const res  = await fetch('/api/enrollments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) { toast(data.error || 'Error', 'error'); return; }
    toast('Student enrolled successfully!');
    setModal(false); setForm({ studentId: '', courseId: '' }); load();
  }

  async function del(id) {
    const res = await fetch('/api/enrollments/' + id, { method: 'DELETE' });
    if (res.ok) { toast('Enrollment removed'); load(); }
    else { const d = await res.json(); toast(d.error || 'Error', 'error'); }
    setConfirm(null);
  }

  const enrolledPairs = new Set(enrollments.map(e => e.studentId + '|' + e.courseId));
  const availCourses  = form.studentId
    ? courses.filter(c => !enrolledPairs.has(form.studentId + '|' + c.id))
    : courses;

  return (
    <div>
      <PageHeader
        title="Enrollments"
        subtitle={'Manage student-course enrollments · ' + enrollments.length + ' total'}
        action={<Btn onClick={() => { setForm({ studentId: '', courseId: '' }); setErrors({}); setModal(true); }}><span>+</span> Enroll Student</Btn>}
      />

      <Card>
        <div className="px-6 py-4 border-b border-gray-50 flex flex-wrap gap-3 items-center">
          <SearchBar value={search} onChange={setSearch} placeholder="Search enrollments…" />
          <select
            value={filterS}
            onChange={e => setFilterS(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-400 bg-white"
          >
            <option value="">All Students</option>
            {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          {filterS && <Btn size="sm" variant="ghost" onClick={() => setFilterS('')}>Clear filter</Btn>}
        </div>

        {loading ? <Skeleton rows={6} /> : (
          <div className="overflow-x-auto">
            {filtered.length === 0
              ? <EmptyState message="No enrollments found" sub="Enroll a student to get started" />
              : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-50">
                      {['Student', 'Course', 'Code', 'Credits', 'Grade', 'Date', 'Actions'].map(h => (
                        <th key={h} className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map(e => (
                      <tr key={e.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900">{e.student?.name}</td>
                        <td className="px-6 py-4 text-gray-700">{e.course?.courseName}</td>
                        <td className="px-6 py-4">
                          <span className="font-mono text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded">{e.course?.courseCode}</span>
                        </td>
                        <td className="px-6 py-4 text-gray-500">{e.course?.credits} cr</td>
                        <td className="px-6 py-4"><GradeBadge grade={e.grade} /></td>
                        <td className="px-6 py-4 text-gray-400 text-xs">{new Date(e.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4">
                          <Btn size="sm" variant="danger" onClick={() => setConfirm(e.id)}>Remove</Btn>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            }
          </div>
        )}
      </Card>

      {/* Enroll Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Enroll Student in Course">
        <div className="space-y-4">
          <Select
            label="Select Student"
            value={form.studentId}
            onChange={e => setForm(f => ({ ...f, studentId: e.target.value, courseId: '' }))}
            error={errors.studentId}
          >
            <option value="">— Choose a student —</option>
            {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.studentId})</option>)}
          </Select>
          <Select
            label="Select Course"
            value={form.courseId}
            onChange={e => setForm(f => ({ ...f, courseId: e.target.value }))}
            error={errors.courseId}
          >
            <option value="">— Choose a course —</option>
            {availCourses.map(c => <option key={c.id} value={c.id}>{c.courseName} ({c.courseCode})</option>)}
          </Select>
          {form.studentId && availCourses.length === 0 && (
            <p className="text-xs text-amber-600 bg-amber-50 rounded-lg p-3">This student is already enrolled in all available courses.</p>
          )}
          <div className="flex gap-3 pt-2">
            <Btn variant="secondary" onClick={() => setModal(false)} className="flex-1">Cancel</Btn>
            <Btn onClick={save} disabled={saving || (form.studentId && availCourses.length === 0)} className="flex-1">{saving ? 'Enrolling…' : 'Enroll Student'}</Btn>
          </div>
        </div>
      </Modal>

      <Confirm open={!!confirm} message="Remove this enrollment? The grade will also be lost." onConfirm={() => del(confirm)} onCancel={() => setConfirm(null)} />
    </div>
  );
}

export default function EnrollmentsPage() {
  return <ToastProvider><EnrollmentsInner /></ToastProvider>;
}

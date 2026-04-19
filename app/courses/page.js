'use client';
import { useState, useEffect } from 'react';
import Modal from '../../components/Modal';
import { Btn, Input, Badge, Card, PageHeader, SearchBar, Confirm, EmptyState, Skeleton } from '../../components/ui';
import { ToastProvider, useToast } from '../../components/Toast';

function CoursesInner() {
  const toast = useToast();
  const [courses,  setCourses]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [modal,    setModal]    = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [confirm,  setConfirm]  = useState(null);
  const [saving,   setSaving]   = useState(false);
  const [errors,   setErrors]   = useState({});
  const [form, setForm] = useState({ courseName: '', courseCode: '', credits: '' });

  const load = () => { setLoading(true); fetch('/api/courses').then(r => r.json()).then(d => { setCourses(Array.isArray(d) ? d : []); setLoading(false); }); };
  useEffect(load, []);

  const filtered = courses.filter(c => {
    const q = search.toLowerCase();
    return !q || c.courseName.toLowerCase().includes(q) || c.courseCode.toLowerCase().includes(q);
  });

  function openAdd()  { setEditing(null); setForm({ courseName: '', courseCode: '', credits: '' }); setErrors({}); setModal(true); }
  function openEdit(c){ setEditing(c); setForm({ courseName: c.courseName, courseCode: c.courseCode, credits: String(c.credits) }); setErrors({}); setModal(true); }

  function validate() {
    const e = {};
    if (!form.courseName.trim()) e.courseName = 'Course name is required';
    if (!form.courseCode.trim()) e.courseCode = 'Course code is required';
    if (!form.credits || isNaN(Number(form.credits)) || Number(form.credits) < 1) e.credits = 'Valid credits (≥1) required';
    return e;
  }

  async function save() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    const url    = editing ? '/api/courses/' + editing.id : '/api/courses';
    const method = editing ? 'PUT' : 'POST';
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data   = await res.json();
    setSaving(false);
    if (!res.ok) { toast(data.error || 'Error', 'error'); return; }
    toast(editing ? 'Course updated!' : 'Course added!');
    setModal(false); load();
  }

  async function del(id) {
    const res = await fetch('/api/courses/' + id, { method: 'DELETE' });
    if (res.ok) { toast('Course deleted'); load(); }
    else { const d = await res.json(); toast(d.error || 'Error', 'error'); }
    setConfirm(null);
  }

  const creditColors = { 1: 'gray', 2: 'blue', 3: 'indigo', 4: 'violet', 5: 'cyan' };

  return (
    <div>
      <PageHeader
        title="Courses"
        subtitle={'Manage academic courses · ' + courses.length + ' total'}
        action={<Btn onClick={openAdd}><span>+</span> Add Course</Btn>}
      />

      <Card>
        <div className="px-6 py-4 border-b border-gray-50">
          <SearchBar value={search} onChange={setSearch} placeholder="Search courses…" />
        </div>

        {loading ? <Skeleton rows={5} /> : (
          <div className="overflow-x-auto">
            {filtered.length === 0
              ? <EmptyState message="No courses found" />
              : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-50">
                      {['Code', 'Course Name', 'Credits', 'Students', 'Actions'].map(h => (
                        <th key={h} className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map(c => (
                      <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <span className="font-mono text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-medium">{c.courseCode}</span>
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-900">{c.courseName}</td>
                        <td className="px-6 py-4">
                          <Badge color={creditColors[c.credits] || 'gray'}>{c.credits} cr</Badge>
                        </td>
                        <td className="px-6 py-4 text-gray-500">{(c.enrollments || []).length} students</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Btn size="sm" variant="secondary" onClick={() => openEdit(c)}>Edit</Btn>
                            <Btn size="sm" variant="danger" onClick={() => setConfirm(c.id)}>Delete</Btn>
                          </div>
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

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Course' : 'Add New Course'}>
        <div className="space-y-4">
          <Input label="Course Name" value={form.courseName} onChange={e => setForm(f => ({ ...f, courseName: e.target.value }))} placeholder="e.g. Data Structures" error={errors.courseName} />
          <Input label="Course Code" value={form.courseCode} onChange={e => setForm(f => ({ ...f, courseCode: e.target.value }))} placeholder="e.g. CS201" error={errors.courseCode} />
          <Input label="Credits" type="number" min="1" max="6" value={form.credits} onChange={e => setForm(f => ({ ...f, credits: e.target.value }))} placeholder="e.g. 3" error={errors.credits} />
          <div className="flex gap-3 pt-2">
            <Btn variant="secondary" onClick={() => setModal(false)} className="flex-1">Cancel</Btn>
            <Btn onClick={save} disabled={saving} className="flex-1">{saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Course'}</Btn>
          </div>
        </div>
      </Modal>

      <Confirm open={!!confirm} message="This will permanently delete the course and all related enrollments." onConfirm={() => del(confirm)} onCancel={() => setConfirm(null)} />
    </div>
  );
}

export default function CoursesPage() {
  return <ToastProvider><CoursesInner /></ToastProvider>;
}

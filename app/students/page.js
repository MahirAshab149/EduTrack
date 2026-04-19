'use client';
import { useState, useEffect } from 'react';
import Modal   from '../../components/Modal';
import { Btn, Input, Select, Badge, Card, PageHeader, SearchBar, Confirm, EmptyState, Skeleton, GradeBadge } from '../../components/ui';
import { ToastProvider, useToast } from '../../components/Toast';

function StudentsInner() {
  const toast = useToast();
  const [students,  setStudents]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [deptFilter,setDeptFilter]= useState('');
  const [modal,     setModal]     = useState(false);
  const [detail,    setDetail]    = useState(null);
  const [editing,   setEditing]   = useState(null);
  const [confirm,   setConfirm]   = useState(null);
  const [saving,    setSaving]    = useState(false);
  const [errors,    setErrors]    = useState({});
  const [form, setForm] = useState({ name: '', studentId: '', department: '' });

  const load = () => {
    setLoading(true);
    fetch('/api/students').then(r => r.json()).then(d => { setStudents(Array.isArray(d) ? d : []); setLoading(false); });
  };
  useEffect(load, []);

  const depts = [...new Set(students.map(s => s.department))].sort();

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    const match = !q || s.name.toLowerCase().includes(q) || s.studentId.toLowerCase().includes(q) || s.department.toLowerCase().includes(q);
    const dept  = !deptFilter || s.department === deptFilter;
    return match && dept;
  });

  function openAdd()  { setEditing(null); setForm({ name: '', studentId: '', department: '' }); setErrors({}); setModal(true); }
  function openEdit(s){ setEditing(s); setForm({ name: s.name, studentId: s.studentId, department: s.department }); setErrors({}); setModal(true); }

  function validate() {
    const e = {};
    if (!form.name.trim())       e.name       = 'Name is required';
    if (!form.studentId.trim())  e.studentId  = 'Student ID is required';
    if (!form.department.trim()) e.department = 'Department is required';
    return e;
  }

  async function save() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    const url    = editing ? '/api/students/' + editing.id : '/api/students';
    const method = editing ? 'PUT' : 'POST';
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data   = await res.json();
    setSaving(false);
    if (!res.ok) { toast(data.error || 'Error saving', 'error'); return; }
    toast(editing ? 'Student updated!' : 'Student added!');
    setModal(false);
    load();
  }

  async function del(id) {
    const res = await fetch('/api/students/' + id, { method: 'DELETE' });
    if (res.ok) { toast('Student deleted', 'success'); load(); }
    else        { const d = await res.json(); toast(d.error || 'Error', 'error'); }
    setConfirm(null);
  }

  return (
    <div>
      <PageHeader
        title="Students"
        subtitle={'Manage student records · ' + students.length + ' total'}
        action={<Btn onClick={openAdd}><span>+</span> Add Student</Btn>}
      />

      <Card>
        <div className="px-6 py-4 border-b border-gray-50 flex flex-wrap gap-3 items-center justify-between">
          <SearchBar value={search} onChange={setSearch} placeholder="Search students…" />
          <select
            value={deptFilter}
            onChange={e => setDeptFilter(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-400 bg-white"
          >
            <option value="">All Departments</option>
            {depts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {loading ? <Skeleton rows={6} /> : (
          <div className="overflow-x-auto">
            {filtered.length === 0
              ? <EmptyState message="No students found" sub="Try adjusting your search or filters" />
              : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-50">
                      {['Student ID', 'Name', 'Department', 'Courses', 'Actions'].map(h => (
                        <th key={h} className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map(s => (
                      <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">{s.studentId}</span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-medium text-gray-900">{s.name}</p>
                        </td>
                        <td className="px-6 py-4">
                          <Badge color="indigo">{s.department}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-500">{(s.enrollments || []).length} enrolled</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Btn size="sm" variant="ghost" onClick={() => setDetail(s)}>View</Btn>
                            <Btn size="sm" variant="secondary" onClick={() => openEdit(s)}>Edit</Btn>
                            <Btn size="sm" variant="danger" onClick={() => setConfirm(s.id)}>Delete</Btn>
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

      {/* Add / Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Student' : 'Add New Student'}>
        <div className="space-y-4">
          <Input label="Full Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Alice Johnson" error={errors.name} />
          <Input label="Student ID" value={form.studentId} onChange={e => setForm(f => ({ ...f, studentId: e.target.value }))} placeholder="e.g. STU006" error={errors.studentId} />
          <Input label="Department" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} placeholder="e.g. Computer Science" error={errors.department} />
          <div className="flex gap-3 pt-2">
            <Btn variant="secondary" onClick={() => setModal(false)} className="flex-1">Cancel</Btn>
            <Btn onClick={save} disabled={saving} className="flex-1">{saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Student'}</Btn>
          </div>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title="Student Profile" size="lg">
        {detail && (
          <div>
            <div className="flex items-center gap-4 mb-6 p-4 bg-indigo-50 rounded-xl">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xl font-bold">
                {detail.name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-gray-900 text-lg">{detail.name}</p>
                <p className="text-sm text-gray-500">{detail.studentId} · {detail.department}</p>
              </div>
            </div>
            <p className="font-semibold text-gray-700 text-sm mb-3">Enrolled Courses</p>
            {(detail.enrollments || []).length === 0
              ? <p className="text-gray-400 text-sm">No courses enrolled.</p>
              : (
                <div className="space-y-2">
                  {detail.enrollments.map(e => (
                    <div key={e.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-800">{e.course?.courseName}</p>
                        <p className="text-xs text-gray-400">{e.course?.courseCode} · {e.course?.credits} credits</p>
                      </div>
                      <GradeBadge grade={e.grade} />
                    </div>
                  ))}
                </div>
              )
            }
          </div>
        )}
      </Modal>

      <Confirm open={!!confirm} message="This will permanently delete the student and all their enrollments." onConfirm={() => del(confirm)} onCancel={() => setConfirm(null)} />
    </div>
  );
}

export default function StudentsPage() {
  return <ToastProvider><StudentsInner /></ToastProvider>;
}

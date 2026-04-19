import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';

export async function GET(req, { params }) {
  try {
    const s = await prisma.student.findUnique({ where: { id: params.id }, include: { enrollments: { include: { course: true } } } });
    if (!s) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(s);
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function PUT(req, { params }) {
  try {
    const { name, studentId, department } = await req.json();
    if (!name || !studentId || !department)
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    const s = await prisma.student.update({ where: { id: params.id }, data: { name: name.trim(), studentId: studentId.trim(), department: department.trim() } });
    return NextResponse.json(s);
  } catch (e) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Student ID already exists' }, { status: 409 });
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await prisma.student.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

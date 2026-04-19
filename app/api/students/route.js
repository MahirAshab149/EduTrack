import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { v4 as uuid } from 'uuid';

export async function GET() {
  try {
    const data = await prisma.student.findMany({
      include: { enrollments: { include: { course: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(req) {
  try {
    const { name, studentId, department } = await req.json();
    if (!name || !studentId || !department)
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    const student = await prisma.student.create({ data: { id: uuid(), name: name.trim(), studentId: studentId.trim(), department: department.trim() } });
    return NextResponse.json(student, { status: 201 });
  } catch (e) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Student ID already exists' }, { status: 409 });
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

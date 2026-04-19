import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { v4 as uuid } from 'uuid';

export async function GET() {
  try {
    const data = await prisma.enrollment.findMany({
      include: { student: true, course: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(req) {
  try {
    const { studentId, courseId } = await req.json();
    if (!studentId || !courseId)
      return NextResponse.json({ error: 'Student and course are required' }, { status: 400 });
    const e = await prisma.enrollment.create({
      data: { id: uuid(), studentId, courseId },
      include: { student: true, course: true },
    });
    return NextResponse.json(e, { status: 201 });
  } catch (e) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Student is already enrolled in this course' }, { status: 409 });
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

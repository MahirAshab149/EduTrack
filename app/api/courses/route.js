import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { v4 as uuid } from 'uuid';

export async function GET() {
  try {
    const data = await prisma.course.findMany({
      include: { enrollments: { include: { student: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(req) {
  try {
    const { courseName, courseCode, credits } = await req.json();
    if (!courseName || !courseCode || !credits)
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    const course = await prisma.course.create({ data: { id: uuid(), courseName: courseName.trim(), courseCode: courseCode.trim().toUpperCase(), credits: parseInt(credits) } });
    return NextResponse.json(course, { status: 201 });
  } catch (e) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Course code already exists' }, { status: 409 });
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

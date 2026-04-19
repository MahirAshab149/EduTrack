import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';

export async function PUT(req, { params }) {
  try {
    const { courseName, courseCode, credits } = await req.json();
    const c = await prisma.course.update({ where: { id: params.id }, data: { courseName: courseName.trim(), courseCode: courseCode.trim().toUpperCase(), credits: parseInt(credits) } });
    return NextResponse.json(c);
  } catch (e) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Course code already exists' }, { status: 409 });
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await prisma.course.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

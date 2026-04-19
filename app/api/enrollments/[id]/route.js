import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';

export async function PUT(req, { params }) {
  try {
    const { grade } = await req.json();
    const e = await prisma.enrollment.update({
      where: { id: params.id },
      data: { grade: grade || null },
      include: { student: true, course: true },
    });
    return NextResponse.json(e);
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function DELETE(req, { params }) {
  try {
    await prisma.enrollment.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

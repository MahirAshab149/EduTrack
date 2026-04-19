const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 }   = require('uuid');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.student.deleteMany();

  const students = await Promise.all([
    prisma.student.create({ data: { id: uuidv4(), name: 'Alice Johnson',  studentId: 'STU001', department: 'Computer Science' } }),
    prisma.student.create({ data: { id: uuidv4(), name: 'Bob Smith',      studentId: 'STU002', department: 'Mathematics'      } }),
    prisma.student.create({ data: { id: uuidv4(), name: 'Carol White',    studentId: 'STU003', department: 'Physics'          } }),
    prisma.student.create({ data: { id: uuidv4(), name: 'David Brown',    studentId: 'STU004', department: 'Computer Science' } }),
    prisma.student.create({ data: { id: uuidv4(), name: 'Eve Davis',      studentId: 'STU005', department: 'Engineering'      } }),
  ]);

  const courses = await Promise.all([
    prisma.course.create({ data: { id: uuidv4(), courseName: 'Intro to Programming', courseCode: 'CS101',  credits: 3 } }),
    prisma.course.create({ data: { id: uuidv4(), courseName: 'Data Structures',      courseCode: 'CS201',  credits: 4 } }),
    prisma.course.create({ data: { id: uuidv4(), courseName: 'Calculus I',            courseCode: 'MTH101', credits: 3 } }),
    prisma.course.create({ data: { id: uuidv4(), courseName: 'Linear Algebra',        courseCode: 'MTH201', credits: 3 } }),
    prisma.course.create({ data: { id: uuidv4(), courseName: 'Physics I',             courseCode: 'PHY101', credits: 4 } }),
  ]);

  const enrs = [
    { studentId: students[0].id, courseId: courses[0].id, grade: 'A'  },
    { studentId: students[0].id, courseId: courses[1].id, grade: 'B+' },
    { studentId: students[0].id, courseId: courses[2].id, grade: 'A-' },
    { studentId: students[1].id, courseId: courses[0].id, grade: 'B'  },
    { studentId: students[1].id, courseId: courses[2].id, grade: 'A'  },
    { studentId: students[2].id, courseId: courses[4].id, grade: 'B+' },
    { studentId: students[2].id, courseId: courses[2].id, grade: 'A'  },
    { studentId: students[3].id, courseId: courses[0].id, grade: 'C+' },
    { studentId: students[3].id, courseId: courses[1].id, grade: 'B'  },
    { studentId: students[4].id, courseId: courses[3].id, grade: 'A-' },
    { studentId: students[4].id, courseId: courses[4].id, grade: null },
  ];
  for (const e of enrs) {
    await prisma.enrollment.create({ data: { id: uuidv4(), ...e } });
  }
  console.log('✅ Seeded successfully!');
}

main().catch(console.error).finally(() => prisma.$disconnect());

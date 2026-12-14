"use server";

import { prisma } from "@/lib/prisma";
import { unstable_noStore as noStore } from "next/cache";

export interface SystemHealthStatus {
  status: "operational" | "degraded";
  latencyMs: number;
  counts: {
    students: number;
    fees: number;
    attendance: number;
    classes: number;
    subjects: number;
    teachers: number;
    results: number;
  };
}

export async function getSystemHealthStatus(): Promise<SystemHealthStatus> {
  noStore();
  const start = Date.now();

  try {
    const [students, fees, attendance, classes, subjects, teachers, results] =
      await Promise.all([
        prisma.student.count(),
        prisma.fee.count(),
        prisma.attendance.count(),
        prisma.academyClass.count(),
        prisma.subject.count(),
        prisma.teacher.count(),
        prisma.result.count(),
      ]);

    return {
      status: "operational",
      latencyMs: Date.now() - start,
      counts: {
        students,
        fees,
        attendance,
        classes,
        subjects,
        teachers,
        results,
      },
    };
  } catch (error) {
    console.error("SYSTEM HEALTH CHECK ERROR:", error);
    return {
      status: "degraded",
      latencyMs: Date.now() - start,
      counts: {
        students: 0,
        fees: 0,
        attendance: 0,
        classes: 0,
        subjects: 0,
        teachers: 0,
        results: 0,
      },
    };
  }
}

export async function exportAcademyBackupData() {
  noStore();

  const [
    students,
    fees,
    attendance,
    classes,
    subjects,
    teachers,
    results,
    notes,
  ] = await Promise.all([
    prisma.student.findMany(),
    prisma.fee.findMany(),
    prisma.attendance.findMany(),
    prisma.academyClass.findMany(),
    prisma.subject.findMany(),
    prisma.teacher.findMany(),
    prisma.result.findMany(),
    prisma.note.findMany(),
  ]);

  const totalRecords =
    students.length +
    fees.length +
    attendance.length +
    classes.length +
    subjects.length +
    teachers.length +
    results.length +
    notes.length;

  return {
    exportedAt: new Date().toISOString(),
    version: "1.0",
    totalRecords,
    counts: {
      students: students.length,
      fees: fees.length,
      attendance: attendance.length,
      classes: classes.length,
      subjects: subjects.length,
      teachers: teachers.length,
      results: results.length,
      notes: notes.length,
    },
    data: {
      students,
      fees,
      attendance,
      classes,
      subjects,
      teachers,
      results,
      notes,
    },
  };
}

import { Student } from "@/types";

export type StudentFilterType = "all" | "active" | "new" | "defaulters";

export function isActiveStudent(student: Student): boolean {
  return student.status === "Active";
}

export function isNewAdmission(student: Student): boolean {
  const adm = new Date(student.admissionDate);
  if (Number.isNaN(adm.getTime())) return false;
  const today = new Date();
  return (
    adm.getMonth() === today.getMonth() &&
    adm.getFullYear() === today.getFullYear()
  );
}

export function isFeeDefaulter(student: Student): boolean {
  if (!student.fees?.length) return false;

  const adm = new Date(student.admissionDate);
  const admYear = adm.getFullYear();
  const admMonth = adm.getMonth() + 1;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  return student.fees.some((fee) => {
    const eligible =
      Number.isNaN(adm.getTime()) ||
      fee.year > admYear ||
      (fee.year === admYear && fee.month >= admMonth);

    if (!eligible) return false;

    const remaining = Number(fee.totalFee ?? 0) - Number(fee.paidAmount ?? 0);
    if (remaining <= 0) return false;

    const due = new Date(fee.dueDate);
    due.setHours(0, 0, 0, 0);

    return fee.status === "Overdue" || due < startOfToday;
  });
}

export function filterStudentsByType(
  students: Student[],
  filter: StudentFilterType
): Student[] {
  switch (filter) {
    case "active":
      return students.filter(isActiveStudent);
    case "new":
      return students.filter(isNewAdmission);
    case "defaulters":
      return students.filter(isFeeDefaulter);
    default:
      return students;
  }
}

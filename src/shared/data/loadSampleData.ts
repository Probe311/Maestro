/**
 * Service pour charger et transformer les données d'exemple depuis le fichier JSON
 */

import sampleDataJson from './sample-data.json';
import { User, Student, Teacher } from '../types';
import { Course, Lesson } from '../types';
import { Instrument } from '../types';
import { Room } from '../types';

// Types pour les données JSON (les dates sont en string)
interface SampleDataJson {
  users: Array<Omit<User, 'createdAt' | 'updatedAt'> & { createdAt: string; updatedAt: string }>;
  teachers: Array<Omit<Teacher, 'createdAt' | 'updatedAt' | 'hireDate' | 'responsibilities' | 'workingHours' | 'absences'> & {
    createdAt: string;
    updatedAt: string;
    hireDate: string;
    responsibilities: Array<Omit<Teacher['responsibilities'][0], 'startDate' | 'endDate'> & {
      startDate: string;
      endDate?: string;
    }>;
    workingHours: {
      weeklyHours: number;
      schedule: { [key: string]: { startTime: string; endTime: string } };
    };
    absences: any[];
  }>;
  students: Array<Omit<Student, 'createdAt' | 'updatedAt' | 'dateOfBirth' | 'enrollmentDate' | 'instruments'> & {
    createdAt: string;
    updatedAt: string;
    dateOfBirth: string;
    enrollmentDate: string;
    instruments: Array<Omit<Student['instruments'][0], 'assignedDate' | 'returnDate'> & {
      assignedDate: string;
      returnDate?: string;
    }>;
  }>;
  instruments: Array<Omit<Instrument, 'createdAt' | 'updatedAt'> & { createdAt: string; updatedAt: string }>;
  rooms: Array<Omit<Room, 'createdAt' | 'updatedAt'> & { createdAt: string; updatedAt: string }>;
  courses: Array<Omit<Course, 'createdAt' | 'updatedAt' | 'startDate' | 'endDate' | 'instrument' | 'teacher' | 'room' | 'students' | 'lessons'> & {
    createdAt: string;
    updatedAt: string;
    startDate: string;
    endDate: string;
  }>;
  lessons: Array<Omit<Lesson, 'createdAt' | 'updatedAt' | 'date' | 'course' | 'teacher' | 'room' | 'students'> & {
    createdAt: string;
    updatedAt: string;
    date: string;
  }>;
  courseStudents: any[];
  lessonStudents: any[];
}

/**
 * Convertit une chaîne de date ISO en objet Date
 */
function parseDate(dateString: string): Date {
  return new Date(dateString);
}

/**
 * Charge et transforme les données d'exemple depuis le JSON
 */
export function loadSampleData() {
  const data = sampleDataJson as unknown as SampleDataJson;

  // Transformer les utilisateurs
  const users: User[] = data.users.map((user) => ({
    ...user,
    createdAt: parseDate(user.createdAt),
    updatedAt: parseDate(user.updatedAt),
  }));

  // Transformer les professeurs
  const teachers: Teacher[] = data.teachers.map((teacher) => ({
    ...teacher,
    createdAt: parseDate(teacher.createdAt),
    updatedAt: parseDate(teacher.updatedAt),
    hireDate: parseDate(teacher.hireDate),
    responsibilities: teacher.responsibilities.map((resp) => ({
      ...resp,
      startDate: parseDate(resp.startDate),
      endDate: resp.endDate ? parseDate(resp.endDate) : undefined,
    })),
    absences: [],
    courses: [], // Initialiser le tableau des cours
  }));

  // Transformer les élèves
  const students: Student[] = data.students.map((student) => ({
    ...student,
    createdAt: parseDate(student.createdAt),
    updatedAt: parseDate(student.updatedAt),
    dateOfBirth: parseDate(student.dateOfBirth),
    enrollmentDate: parseDate(student.enrollmentDate),
    instruments: student.instruments.map((instrument) => ({
      ...instrument,
      assignedDate: parseDate(instrument.assignedDate),
      returnDate: instrument.returnDate ? parseDate(instrument.returnDate) : undefined,
    })),
    enrollments: [],
    payments: [],
    courses: [],
  }));

  // Transformer les instruments
  const instruments: Instrument[] = data.instruments.map((instrument) => ({
    ...instrument,
    createdAt: parseDate(instrument.createdAt),
    updatedAt: parseDate(instrument.updatedAt),
  }));

  // Transformer les salles
  const rooms: Room[] = data.rooms.map((room) => ({
    ...room,
    createdAt: parseDate(room.createdAt),
    updatedAt: parseDate(room.updatedAt),
  }));

  // Transformer les cours (avec références aux entités)
  const courses: Course[] = data.courses.map((course) => {
    const instrument = instruments.find((i) => i.id === course.instrumentId);
    const teacher = teachers.find((t) => t.id === course.teacherId);
    const room = rooms.find((r) => r.id === course.roomId);

    if (!instrument || !teacher) {
      throw new Error(`Données invalides pour le cours ${course.id}`);
    }

    return {
      ...course,
      createdAt: parseDate(course.createdAt),
      updatedAt: parseDate(course.updatedAt),
      startDate: parseDate(course.startDate),
      endDate: parseDate(course.endDate),
      instrument,
      teacher,
      room: room || undefined,
      students: [],
      lessons: [],
    };
  });

  // Transformer les leçons (avec références aux entités et devoirs)
  const lessons: Lesson[] = data.lessons.map((lesson) => {
    const course = courses.find((c) => c.id === lesson.courseId);
    const teacher = teachers.find((t) => t.id === lesson.teacherId);
    const room = rooms.find((r) => r.id === lesson.roomId);

    if (!course || !teacher) {
      throw new Error(`Données invalides pour la leçon ${lesson.id}`);
    }

    // Associer les élèves de la leçon
    const lessonStudentsData = data.lessonStudents.filter((ls) => ls.lessonId === lesson.id);
    const studentsForLesson = lessonStudentsData
      .map((ls) => {
        const student = students.find((s) => s.id === ls.studentId);
        if (!student) return null;
        return {
          id: ls.id,
          lessonId: lesson.id,
          studentId: student.id,
          student,
          attendance: ls.attendance,
          grade: ls.grade || undefined,
          notes: ls.notes || undefined,
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);

    return {
      ...lesson,
      createdAt: parseDate(lesson.createdAt),
      updatedAt: parseDate(lesson.updatedAt),
      date: parseDate(lesson.date),
      course,
      teacher,
      room: room || undefined,
      students: studentsForLesson,
      // Le champ homework est déjà présent dans les données JSON
    };
  });

  // Associer les leçons aux cours
  lessons.forEach((lesson) => {
    const course = courses.find((c) => c.id === lesson.courseId);
    if (course) {
      course.lessons.push(lesson);
    }
  });

  // Associer les élèves aux cours
  data.courseStudents.forEach((cs) => {
    const course = courses.find((c) => c.id === cs.courseId);
    const student = students.find((s) => s.id === cs.studentId);

    if (course && student) {
      course.students.push({
        ...cs,
        student,
        attendance: cs.attendance.map((att: any) => ({
          ...att,
          date: parseDate(att.date),
        })),
      });
      course.currentStudents = course.students.length;
    }
  });

  // Associer les cours aux élèves et professeurs
  courses.forEach((course) => {
    course.students.forEach((cs) => {
      const student = students.find((s) => s.id === cs.studentId);
      if (student) {
        student.courses.push(course);
      }
    });

    const teacher = teachers.find((t) => t.id === course.teacherId);
    if (teacher) {
      teacher.courses.push(course);
    }
  });

  return {
    users,
    teachers,
    students,
    instruments,
    rooms,
    courses,
    lessons,
  };
}

/**
 * Récupère uniquement les leçons avec leurs devoirs
 */
export function getLessonsWithHomework() {
  const { lessons } = loadSampleData();
  return lessons.filter((lesson) => lesson.homework && lesson.homework.trim().length > 0);
}

/**
 * Récupère les devoirs d'un élève spécifique
 */
export function getStudentHomework(studentId: string) {
  const { lessons } = loadSampleData();
  return lessons
    .filter((lesson) => {
      const hasStudent = lesson.students.some((ls) => ls.studentId === studentId);
      return hasStudent && lesson.homework && lesson.homework.trim().length > 0;
    })
    .map((lesson) => ({
      lesson,
      homework: lesson.homework!,
      course: lesson.course,
      date: lesson.date,
    }));
}


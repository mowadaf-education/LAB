import { createHybridCollectionClient } from './hybridCollection';

export interface StudentClass {
  id: string;
  name: string;
  level: string;
  academicYear?: string;
  groups: string[];
  createdAt?: any;
  updatedAt?: any;
}

export interface LabSession {
  id: string;
  classId?: string;
  className: string;
  groupName: string;
  teacherName: string;
  roomName: string;
  benches: number;
  status: 'active' | 'completed';
  date?: string;
  incidents?: any[];
  createdAt?: any;
  updatedAt?: any;
}

const classClient = createHybridCollectionClient<StudentClass>({
  collectionKey: 'student_classes',
  endpoint: '/api/db/student-classes',
  buildDefaultPayload: (data) => ({
    name: data.name || 'قسم',
    level: data.level || '1',
    groups: Array.isArray(data.groups) ? data.groups : [],
  }),
});

const sessionClient = createHybridCollectionClient<LabSession>({
  collectionKey: 'lab_sessions',
  endpoint: '/api/db/lab-sessions',
  buildDefaultPayload: (data) => ({
    className: data.className || 'قسم',
    groupName: data.groupName || 'الفوج 1',
    teacherName: data.teacherName || '',
    roomName: data.roomName || 'المخبر 1',
    benches: Number(data.benches) || 12,
    status: data.status || 'active',
  }),
});

export const getStudentClasses = classClient.list;
export const createStudentClass = classClient.create;
export const updateStudentClass = classClient.update;
export const deleteStudentClass = classClient.remove;

export const getLabSessions = sessionClient.list;
export const createLabSession = sessionClient.create;
export const updateLabSession = sessionClient.update;
export const deleteLabSession = sessionClient.remove;
